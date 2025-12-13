import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { GroupError, joinGroup } from "@/lib/groups";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const joinCode =
    typeof body?.joinCode === "string" ? body.joinCode : "";

  try {
    const { group, created } = await joinGroup({
      joinCode,
      userId: session.user.id,
    });

    return NextResponse.json(
      { group, message: created ? "Joined" : "Already joined" },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    if (error instanceof GroupError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Failed to join group", error);
    return NextResponse.json(
      { error: "Unable to join group right now" },
      { status: 500 },
    );
  }
}
