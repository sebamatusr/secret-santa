# Secret Santa Test Cases

Goal: cover the end-to-end game loop (auth → group lifecycle → draw → visibility) plus failure/edge paths. Use factories/mocks for DB and auth where possible; seed randomness for reproducibility.

## Authentication & Session
- Sign-in success: valid credentials produce session with user id/name in token and session.
- Sign-in failure: wrong password rejects with error; no session created.
- Register flow: new user is created, password is hashed, and auto sign-in succeeds. Duplicate username returns 409.
- Auth guards: unauthenticated access to protected routes (dashboard, group APIs) returns 401/redirects to signin.

## Group Creation & Membership
- Create group: owner added as member; join code is generated and unique; description optional.
- Join group: valid join code adds user as member; repeat join is idempotent (no duplicate rows).
- Invalid join code: returns 404 and does not create membership.
- Join after draw: joining a group with `drawnAt` set returns 400 and blocks membership.
- Membership queries: dashboard lists all groups for a user with correct member counts.

## Draw Mechanics
- Minimum participants: attempt to draw with <2 members returns 400.
- Owner-only action: non-owner draw returns 403.
- Idempotency: if assignments already exist or `drawnAt` is set, draw returns 400/409 and does not reassign.
- No self-assignments: every pair has `giverId !== receiverId`.
- Full coverage: every member is both a giver and a receiver exactly once.
- Deterministic under seed: with a seeded RNG wrapper, repeated draws yield same pairs (optional helper for testing).
- Even/odd counts: works for 2, 3, 4, 5+ participants; circle rotation covers all.
- Persistence: assignments and `drawnAt` are written in a transaction; partial failures roll back both tables.

## Assignment Visibility
- Post-draw view: giver sees exactly their receiver; others cannot see their pairing.
- No assignments before draw: dashboard shows pending state with no receiverName.
- After draw rerender: dashboard reflects `drawnAt` and receiver name for the current user.

## Edge Cases & Errors
- Concurrent draws: two draw requests racing still produce a single assignment set (e.g., via unique constraint/transaction).
- Join code uniqueness: generator retries collisions and errors after repeated failure.
- Input validation: missing group name, join code, or group id responds with 400.
- Unauthorized access: unauthenticated POSTs to group/join/draw return 401.
- Cleanup on deletion: if a group is deleted (future feature), cascading deletes remove members/assignments.

## UI Flows (integration smoke)
- Redirects: root `/` redirects to dashboard when logged in, otherwise to signin; signin/register redirect to dashboard if already authenticated.
- Form states: loading/disabled buttons during submit; error banners display API errors on create/join/draw/signin/register.
- Sign out: dashboard logout sends user to signin and clears session.
