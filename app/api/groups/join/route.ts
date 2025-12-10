import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { groupMembers } from "@/db/schema";
import { authOptions } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const joinCode =
    typeof body?.joinCode === "string" ? body.joinCode.trim().toUpperCase() : "";

  if (!joinCode) {
    return NextResponse.json({ error: "Join code is required" }, { status: 400 });
  }

  const group = await db.query.groups.findFirst({
    where: (table, { eq }) => eq(table.joinCode, joinCode),
  });

  if (!group) {
    return NextResponse.json({ error: "Invalid join code" }, { status: 404 });
  }

  if (group.drawnAt) {
    return NextResponse.json(
      { error: "This group already ran the draw" },
      { status: 400 },
    );
  }

  const existingMembership = await db.query.groupMembers.findFirst({
    where: (table, { eq, and }) =>
      and(eq(table.groupId, group.id), eq(table.userId, session.user!.id)),
  });

  if (existingMembership) {
    return NextResponse.json({ group, message: "Already joined" }, { status: 200 });
  }

  await db.insert(groupMembers).values({
    groupId: group.id,
    userId: session.user.id,
  });

  return NextResponse.json({ group }, { status: 201 });
}
