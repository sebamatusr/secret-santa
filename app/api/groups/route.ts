import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { GroupError, createGroup } from "@/lib/groups";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";

  try {
    const group = await createGroup({
      name,
      description,
      ownerId: session.user.id,
    });
    return NextResponse.json({ group }, { status: 201 });
  } catch (error) {
    if (error instanceof GroupError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Failed to create group", error);
    return NextResponse.json(
      { error: "Unable to create group right now" },
      { status: 500 },
    );
  }
}
