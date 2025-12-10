import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { db } from "@/db";
import { groupMembers, groups } from "@/db/schema";
import { authOptions } from "@/lib/auth";

async function generateJoinCode() {
  // Generate a short, uppercase code and ensure it is unique.
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = randomBytes(12).toString("base64url").slice(0, 10).toUpperCase();
    const existing = await db.query.groups.findFirst({
      where: (table, { eq }) => eq(table.joinCode, code),
    });
    if (!existing) {
      return code;
    }
  }
  throw new Error("Unable to generate join code");
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";

  if (!name) {
    return NextResponse.json({ error: "Group name is required" }, { status: 400 });
  }

  try {
    const joinCode = await generateJoinCode();
    const group = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(groups)
        .values({
          name,
          description: description || null,
          ownerId: session.user!.id,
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
        userId: session.user!.id,
      });

      return created;
    });

    return NextResponse.json({ group }, { status: 201 });
  } catch (error) {
    console.error("Failed to create group", error);
    return NextResponse.json(
      { error: "Unable to create group right now" },
      { status: 500 },
    );
  }
}
