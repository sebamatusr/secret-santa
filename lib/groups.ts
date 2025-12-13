import { randomBytes } from "crypto";

import { db as defaultDb } from "@/db";
import { groupMembers, groups } from "@/db/schema";

export class GroupError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type DbClient = typeof defaultDb;

async function generateJoinCode(db: DbClient) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = randomBytes(12).toString("base64url").slice(0, 10).toUpperCase();
    const existing = await db.query.groups.findFirst({
      where: (table, { eq }) => eq(table.joinCode, code),
    });
    if (!existing) {
      return code;
    }
  }
  throw new GroupError("Unable to generate join code", 500);
}

export async function createGroup({
  name,
  description,
  ownerId,
  db = defaultDb,
}: {
  name: string;
  description?: string | null;
  ownerId: string;
  db?: DbClient;
}) {
  if (!name.trim()) {
    throw new GroupError("Group name is required", 400);
  }

  const joinCode = await generateJoinCode(db);

  const group = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(groups)
      .values({
        name: name.trim(),
        description: description?.trim() || null,
        ownerId,
        joinCode,
      })
      .returning({
        id: groups.id,
        name: groups.name,
        description: groups.description,
        joinCode: groups.joinCode,
        ownerId: groups.ownerId,
        drawnAt: groups.drawnAt,
      });

    await tx.insert(groupMembers).values({
      groupId: created.id,
      userId: ownerId,
    });

    return created;
  });

  return group;
}

export async function joinGroup({
  joinCode,
  userId,
  db = defaultDb,
}: {
  joinCode: string;
  userId: string;
  db?: DbClient;
}) {
  const code = joinCode.trim().toUpperCase();
  if (!code) {
    throw new GroupError("Join code is required", 400);
  }

  const group = await db.query.groups.findFirst({
    where: (table, { eq }) => eq(table.joinCode, code),
  });

  if (!group) {
    throw new GroupError("Invalid join code", 404);
  }

  if (group.drawnAt) {
    throw new GroupError("This group already ran the draw", 400);
  }

  const existingMembership = await db.query.groupMembers.findFirst({
    where: (table, { eq, and }) => and(eq(table.groupId, group.id), eq(table.userId, userId)),
  });

  if (existingMembership) {
    return { group, created: false };
  }

  await db.insert(groupMembers).values({
    groupId: group.id,
    userId,
  });

  return { group, created: true };
}
