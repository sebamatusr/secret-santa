import { randomInt } from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { assignments, groupMembers, groups } from "@/db/schema";
import { authOptions } from "@/lib/auth";

function buildAssignments(memberIds: string[]) {
  const shuffled = [...memberIds];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Pair each giver to the next person in the shuffled circle to avoid self-matches.
  return shuffled.map((giverId, index) => ({
    giverId,
    receiverId: shuffled[(index + 1) % shuffled.length],
  }));
}

export async function POST(
  _request: Request,
  { params }: { params: { groupId: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const groupId = params.groupId;
  if (!groupId) {
    return NextResponse.json({ error: "Group id is required" }, { status: 400 });
  }

  const group = await db.query.groups.findFirst({
    where: (table, { eq }) => eq(table.id, groupId),
  });

  if (!group) {
    return NextResponse.json({ error: "Group not found" }, { status: 404 });
  }

  if (group.ownerId !== session.user.id) {
    return NextResponse.json({ error: "Only the group owner can run the draw" }, { status: 403 });
  }

  if (group.drawnAt) {
    return NextResponse.json(
      { error: "The draw for this group has already been run" },
      { status: 400 },
    );
  }

  const existingAssignments = await db
    .select({ id: assignments.id })
    .from(assignments)
    .where(eq(assignments.groupId, groupId));

  if (existingAssignments.length > 0) {
    return NextResponse.json(
      { error: "Assignments already exist for this group" },
      { status: 409 },
    );
  }

  const members = await db
    .select({ userId: groupMembers.userId })
    .from(groupMembers)
    .where(eq(groupMembers.groupId, groupId));

  if (members.length < 2) {
    return NextResponse.json(
      { error: "At least two participants are required to run the draw" },
      { status: 400 },
    );
  }

  const memberIds = members.map((member) => member.userId);
  const pairs = buildAssignments(memberIds);

  try {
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

    return NextResponse.json({
      success: true,
      assignments: pairs.length,
    });
  } catch (error) {
    console.error("Failed to run draw", error);
    return NextResponse.json(
      { error: "Unable to run draw for this group" },
      { status: 500 },
    );
  }
}
