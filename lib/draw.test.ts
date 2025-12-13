import { beforeEach, describe, expect, it, vi } from "vitest";

import { assignments, groupMembers, groups } from "@/db/schema";
import { DrawError, runGroupDraw } from "./draw";

const groupFindFirst = vi.fn();
let assignmentsResult: Array<{ id?: string }> = [];
let membersResult: Array<{ userId: string }> = [];
let insertedAssignments: any[] = [];
let updatedDrawAt = false;

const db = {
  query: {
    groups: { findFirst: groupFindFirst },
  },
  select: vi.fn(() => ({
    from: (table: unknown) => ({
      where: vi.fn(async () => {
        if (table === assignments) return assignmentsResult;
        if (table === groupMembers) return membersResult;
        return [];
      }),
    }),
  })),
  transaction: vi.fn(async (callback: any) =>
    callback({
      insert: (table: unknown) => ({
        values: vi.fn(async (values: any[]) => {
          if (table === assignments) {
            insertedAssignments = values;
          }
        }),
      }),
      update: (table: unknown) => ({
        set: vi.fn(() => ({
          where: vi.fn(() => {
            if (table === groups) {
              updatedDrawAt = true;
            }
          }),
        })),
      }),
    }),
  ),
} as unknown as any;

const randomSpy = vi.spyOn(Math, "random");

beforeEach(() => {
  vi.clearAllMocks();
  assignmentsResult = [];
  membersResult = [];
  insertedAssignments = [];
  updatedDrawAt = false;
  randomSpy.mockReturnValue(0.1);
});

describe("runGroupDraw", () => {
  const baseGroup = {
    id: "group-1",
    name: "Friends",
    description: null,
    joinCode: "JOINCODE1",
    ownerId: "owner-1",
    drawnAt: null as Date | null,
  };

  it("creates assignments and marks group as drawn", async () => {
    groupFindFirst.mockResolvedValue(baseGroup);
    membersResult = [{ userId: "a" }, { userId: "b" }, { userId: "c" }];

    const count = await runGroupDraw({ groupId: "group-1", userId: "owner-1", db });

    expect(count).toBe(3);
    expect(insertedAssignments).toHaveLength(3);
    expect(updatedDrawAt).toBe(true);

    const givers = insertedAssignments.map((a) => a.giverId);
    const receivers = insertedAssignments.map((a) => a.receiverId);

    expect(new Set(givers)).toEqual(new Set(["a", "b", "c"]));
    expect(new Set(receivers)).toEqual(new Set(["a", "b", "c"]));
    insertedAssignments.forEach((assignment) => {
      expect(assignment.groupId).toBe("group-1");
      expect(assignment.giverId).not.toBe(assignment.receiverId);
    });
  });

  it("rejects non-owners", async () => {
    groupFindFirst.mockResolvedValue({ ...baseGroup, ownerId: "other" });
    await expect(
      runGroupDraw({ groupId: "group-1", userId: "owner-1", db }),
    ).rejects.toEqual(new DrawError("Only the group owner can run the draw", 403));
  });

  it("rejects missing group id", async () => {
    await expect(runGroupDraw({ groupId: "  ", userId: "owner-1", db })).rejects.toEqual(
      new DrawError("Group id is required", 400),
    );
  });

  it("rejects missing groups", async () => {
    groupFindFirst.mockResolvedValue(undefined);
    await expect(
      runGroupDraw({ groupId: "missing", userId: "owner-1", db }),
    ).rejects.toEqual(new DrawError("Group not found", 404));
  });

  it("rejects already drawn groups", async () => {
    groupFindFirst.mockResolvedValue({ ...baseGroup, drawnAt: new Date() });

    await expect(
      runGroupDraw({ groupId: "group-1", userId: "owner-1", db }),
    ).rejects.toEqual(new DrawError("The draw for this group has already been run", 400));
  });

  it("rejects when assignments already exist", async () => {
    groupFindFirst.mockResolvedValue(baseGroup);
    assignmentsResult = [{ id: "existing" }];
    await expect(
      runGroupDraw({ groupId: "group-1", userId: "owner-1", db }),
    ).rejects.toEqual(new DrawError("Assignments already exist for this group", 409));
  });

  it("requires at least two members", async () => {
    groupFindFirst.mockResolvedValue(baseGroup);
    membersResult = [{ userId: "only" }];
    await expect(
      runGroupDraw({ groupId: "group-1", userId: "owner-1", db }),
    ).rejects.toEqual(
      new DrawError("At least two participants are required to run the draw", 400),
    );
  });
});
