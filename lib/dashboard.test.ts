import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadDashboardGroups } from "./dashboard";

const memberships = vi.fn();
const groups = vi.fn();
const memberSelect = vi.fn();
const assignmentSelect = vi.fn();
const usersSelect = vi.fn();

const db = {
  query: {
    groupMembers: { findMany: memberships },
    groups: { findMany: groups },
  },
  select: vi.fn((fields) => {
    if (fields.receiverId) {
      return { from: () => ({ where: () => assignmentSelect() }) };
    }
    if (fields.id) {
      return { from: () => ({ where: () => usersSelect() }) };
    }
    if (fields.groupId) {
      return { from: () => ({ where: () => memberSelect() }) };
    }
    return { from: () => ({ where: () => [] }) };
  }),
} as unknown as any;

beforeEach(() => {
  vi.clearAllMocks();
  memberships.mockResolvedValue([]);
  groups.mockResolvedValue([]);
  memberSelect.mockResolvedValue([]);
  assignmentSelect.mockResolvedValue([]);
  usersSelect.mockResolvedValue([]);
});

describe("loadDashboardGroups", () => {
  it("returns empty array when user has no memberships", async () => {
    memberships.mockResolvedValue([]);

    const result = await loadDashboardGroups("user-1", db);
    expect(result).toEqual([]);
  });

  it("includes receiver only for current user assignments", async () => {
    memberships.mockResolvedValue([
      { groupId: "g1" },
      { groupId: "g2" },
    ]);
  groups.mockResolvedValue([
    {
      id: "g1",
        name: "G1",
        description: null,
        joinCode: "CODE1",
        drawnAt: new Date("2024-01-01T00:00:00Z"),
        ownerId: "user-1",
      },
      {
        id: "g2",
        name: "G2",
        description: null,
        joinCode: "CODE2",
        drawnAt: null,
        ownerId: "other",
      },
    ]);
  memberSelect.mockResolvedValue([
      { groupId: "g1", userId: "user-1" },
      { groupId: "g1", userId: "friend-1" },
      { groupId: "g1", userId: "friend-2" },
      { groupId: "g2", userId: "user-1" },
    ]);
    assignmentSelect.mockResolvedValue([
      { groupId: "g1", receiverId: "friend-1" }, // current user assignment
      { groupId: "g1", receiverId: "friend-2" }, // other user's assignment (ignored)
    ]);
    usersSelect.mockResolvedValue([
      { id: "user-1", username: "Sage" },
      { id: "friend-1", username: "Snow" },
      { id: "friend-2", username: "Pine" },
    ]);

    const result = await loadDashboardGroups("user-1", db);

    expect(result).toHaveLength(2);

    const g1 = result.find((g) => g.id === "g1");
    const g2 = result.find((g) => g.id === "g2");

    expect(g1?.receiverName).toBe("Snow");
    expect(g1?.memberCount).toBe(3);
    expect(g1?.drawnAt).toBe("2024-01-01T00:00:00.000Z");
    expect(g1?.members).toEqual(["Sage", "Snow", "Pine"]);

    expect(g2?.receiverName).toBeNull();
    expect(g2?.memberCount).toBe(1);
    expect(g2?.members).toBeUndefined();
  });
});
