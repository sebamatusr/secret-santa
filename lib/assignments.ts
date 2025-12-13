/**
 * Shuffle participants and generate giver/receiver pairs with no self-assignments.
 */
export function buildAssignments(memberIds: string[]) {
  const shuffled = [...memberIds];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.map((giverId, index) => ({
    giverId,
    receiverId: shuffled[(index + 1) % shuffled.length],
  }));
}
