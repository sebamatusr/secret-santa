import { describe, expect, it } from "vitest";

import { buildAssignments } from "./assignments";

describe("buildAssignments", () => {
  it("creates pairs without self-assignments and covers all members", () => {
    const members = ["a", "b", "c", "d"];
    const pairs = buildAssignments(members);

    expect(pairs).toHaveLength(members.length);

    const receivers = new Set(pairs.map((pair) => pair.receiverId));

    pairs.forEach((pair) => {
      expect(pair.giverId).not.toBe(pair.receiverId);
      expect(receivers.has(pair.receiverId)).toBe(true);
      expect(members).toContain(pair.giverId);
    });

    // Every member should appear as a receiver exactly once in the cycle.
    expect(receivers.size).toBe(members.length);
  });
});
