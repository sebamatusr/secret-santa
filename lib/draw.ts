import { eq } from "drizzle-orm";

import { db as defaultDb } from "@/db";
import { assignments, groupMembers, groups } from "@/db/schema";
import { buildAssignments } from "./assignments";

export class DrawError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type DbClient = typeof defaultDb;

export async function runGroupDraw({
  groupId,
  userId,
  db = defaultDb,
}: {
  groupId: string;
  userId: string;
  db?: DbClient;
}) {
  if (!groupId.trim()) {
    throw new DrawError("Group id is required", 400);
  }

  const group = await db.query.groups.findFirst({
    where: (table, { eq: eqHelper }) => eqHelper(table.id, groupId),
  });

  if (!group) {
    throw new DrawError("Group not found", 404);
  }

  if (group.ownerId !== userId) {
    throw new DrawError("Only the group owner can run the draw", 403);
  }

  if (group.drawnAt) {
    throw new DrawError("The draw for this group has already been run", 400);
  }

  const existingAssignments = await db
    .select({ id: assignments.id })
    .from(assignments)
    .where(eq(assignments.groupId, groupId));

  if (existingAssignments.length > 0) {
    throw new DrawError("Assignments already exist for this group", 409);
  }

  const members = await db
    .select({ userId: groupMembers.userId })
    .from(groupMembers)
    .where(eq(groupMembers.groupId, groupId));

  if (members.length < 2) {
    throw new DrawError("At least two participants are required to run the draw", 400);
  }

  const memberIds = members.map((member) => member.userId);
  const pairs = buildAssignments(memberIds);

  await db.transaction(async (tx) => {
    await tx.insert(assignments).values(
      pairs.map((pair) => ({
        groupId,
        giverId: pair.giverId,
        receiverId: pair.receiverId,
      })),
    );

    await tx
      .update(groups)
      .set({ drawnAt: new Date() })
      .where(eq(groups.id, groupId));
  });

  return pairs.length;
}
