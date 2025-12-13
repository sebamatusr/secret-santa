import { beforeEach, describe, expect, it, vi } from "vitest";

import { groupMembers } from "@/db/schema";
import { GroupError, createGroup, joinGroup } from "./groups";

const groupFindFirst = vi.fn();
const memberFindFirst = vi.fn();
const insertMember = vi.fn();

const db = {
  query: {
    groups: { findFirst: groupFindFirst },
    groupMembers: { findFirst: memberFindFirst },
  },
  insert: vi.fn(() => ({
    values: insertMember,
  })),
  transaction: vi.fn(async (callback: any) =>
    callback({
      insert: (table: unknown) => {
        if (table === groupMembers) {
          return { values: insertMember };
        }
        return {
          values: vi.fn(() => ({
            returning: vi.fn(async () => [
              {
                id: "group-1",
                name: "Friends",
                description: "Desc",
                joinCode: "JOINCODE1",
                ownerId: "owner-1",
                drawnAt: null,
              },
            ]),
          })),
        };
      },
    }),
  ),
} as unknown as any;

const randomBytesMock = vi.fn();

vi.mock("crypto", () => ({
  randomBytes: (...args: unknown[]) => randomBytesMock(...args),
}));

beforeEach(() => {
  vi.clearAllMocks();
  // Default: first generated code is unused.
  randomBytesMock.mockReturnValue(Buffer.from("abcdefghij12"));
  groupFindFirst.mockResolvedValue(undefined);
  memberFindFirst.mockResolvedValue(undefined);
  insertMember.mockResolvedValue(undefined);
});

describe("createGroup", () => {
  it("creates a group and adds owner as member", async () => {
    const group = await createGroup({
      name: " Friends ",
      description: "  ",
      ownerId: "owner-1",
      db,
    });

    expect(group.joinCode).toBeDefined();
    expect(db.transaction).toHaveBeenCalled();
    expect(insertMember).toHaveBeenCalledWith({
      groupId: "group-1",
      userId: "owner-1",
    });
  });

  it("retries join codes until unique", async () => {
    const codes = ["duplicate-1", "unique-2"];
    randomBytesMock.mockImplementation(() =>
      Buffer.from(codes.shift() ?? "fallback"),
    );
    groupFindFirst.mockResolvedValueOnce({ id: "existing" }).mockResolvedValueOnce(undefined);

    const group = await createGroup({
      name: "New Group",
      ownerId: "owner-1",
      db,
    });

    expect(group.joinCode).toBeDefined();
    expect(groupFindFirst).toHaveBeenCalledTimes(2);
  });

  it("throws when name is missing", async () => {
    await expect(
      createGroup({ name: " ", ownerId: "owner-1", db }),
    ).rejects.toEqual(new GroupError("Group name is required", 400));
  });

  it("throws when unable to generate a unique join code", async () => {
    randomBytesMock.mockReturnValue(Buffer.from("duplicate"));
    groupFindFirst.mockResolvedValue({ id: "existing" });

    await expect(
      createGroup({ name: "Stuck", ownerId: "owner-1", db }),
    ).rejects.toEqual(new GroupError("Unable to generate join code", 500));
  });
});

describe("joinGroup", () => {
  const baseGroup = {
    id: "group-1",
    name: "Friends",
    description: null,
    joinCode: "JOINCODE1",
    ownerId: "owner-1",
    drawnAt: null,
  };

  beforeEach(() => {
    groupFindFirst.mockResolvedValue(baseGroup);
  });

  it("joins group when code is valid", async () => {
    const result = await joinGroup({ joinCode: "joincode1", userId: "user-1", db });

    expect(result.created).toBe(true);
    expect(insertMember).toHaveBeenCalledWith({
      groupId: "group-1",
      userId: "user-1",
    });
  });

  it("is idempotent when already member", async () => {
    memberFindFirst.mockResolvedValueOnce({ id: "member-1" });

    const result = await joinGroup({ joinCode: "joincode1", userId: "user-1", db });

    expect(result.created).toBe(false);
    expect(insertMember).not.toHaveBeenCalled();
  });

  it("throws for missing join code", async () => {
    await expect(joinGroup({ joinCode: " ", userId: "user-1", db })).rejects.toEqual(
      new GroupError("Join code is required", 400),
    );
  });

  it("throws for invalid code", async () => {
    groupFindFirst.mockResolvedValueOnce(undefined);

    await expect(joinGroup({ joinCode: "bad", userId: "user-1", db })).rejects.toEqual(
      new GroupError("Invalid join code", 404),
    );
  });

  it("throws if draw already ran", async () => {
    groupFindFirst.mockResolvedValueOnce({ ...baseGroup, drawnAt: new Date() });

    await expect(joinGroup({ joinCode: "joincode1", userId: "user-1", db })).rejects.toEqual(
      new GroupError("This group already ran the draw", 400),
    );
  });
});
