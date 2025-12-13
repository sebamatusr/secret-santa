import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { DrawError, runGroupDraw } from "@/lib/draw";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { groupId } = await params;
  if (!groupId) {
    return NextResponse.json({ error: "Group id is required" }, { status: 400 });
  }

  try {
    const count = await runGroupDraw({
      groupId,
      userId: session.user.id,
    });

    return NextResponse.json({ success: true, assignments: count });
  } catch (error) {
    if (error instanceof DrawError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Failed to run draw", error);
    return NextResponse.json(
      { error: "Unable to run draw for this group" },
      { status: 500 },
    );
  }
}
