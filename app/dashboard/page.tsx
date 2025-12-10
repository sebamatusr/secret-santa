import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { assignments, groupMembers, users } from "@/db/schema";
import { authOptions } from "@/lib/auth";
import DashboardClient from "./client";

type GroupSummary = {
  id: string;
  name: string;
  description: string | null;
  joinCode: string;
  drawnAt: string | null;
  isOwner: boolean;
  memberCount: number;
  receiverName: string | null;
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect(`/signin?callbackUrl=/dashboard`);
  }

  const userId = session.user.id;

  const memberships = await db.query.groupMembers.findMany({
    where: (table, { eq }) => eq(table.userId, userId),
  });

  const groupIds = memberships.map((membership) => membership.groupId);

  if (groupIds.length === 0) {
    return (
      <DashboardClient
        groups={[]}
        userName={session.user.name ?? session.user.email ?? "Amigo secreto"}
      />
    );
  }

  const userGroups = await db.query.groups.findMany({
    where: (table, { inArray }) => inArray(table.id, groupIds),
    orderBy: (table, { desc }) => desc(table.createdAt),
  });

  const memberRows = await db
    .select({ groupId: groupMembers.groupId })
    .from(groupMembers)
    .where(inArray(groupMembers.groupId, groupIds));

  const memberCounts = memberRows.reduce<Record<string, number>>(
    (counts, row) => {
      counts[row.groupId] = (counts[row.groupId] ?? 0) + 1;
      return counts;
    },
    {},
  );

  const myAssignments = await db
    .select({
      groupId: assignments.groupId,
      receiverId: assignments.receiverId,
    })
    .from(assignments)
    .where(
      and(
        eq(assignments.giverId, userId),
        inArray(assignments.groupId, groupIds),
      ),
    );

  const receiverIds = Array.from(
    new Set(myAssignments.map((assignment) => assignment.receiverId)),
  );

  const receivers =
    receiverIds.length > 0
      ? await db
          .select({
            id: users.id,
            username: users.username,
          })
          .from(users)
          .where(inArray(users.id, receiverIds))
      : [];

  const receiverMap = receivers.reduce<Record<string, string>>((map, user) => {
    map[user.id] = user.username;
    return map;
  }, {});

  const groupsForDashboard: GroupSummary[] = userGroups.map((group) => {
    const assignment = myAssignments.find(
      (candidate) => candidate.groupId === group.id,
    );

    return {
      id: group.id,
      name: group.name,
      description: group.description,
      joinCode: group.joinCode,
      drawnAt: group.drawnAt ? group.drawnAt.toISOString() : null,
      isOwner: group.ownerId === userId,
      memberCount: memberCounts[group.id] ?? 0,
      receiverName: assignment ? receiverMap[assignment.receiverId] ?? null : null,
    };
  });

  return (
    <DashboardClient
      groups={groupsForDashboard}
      userName={session.user.name ?? session.user.email ?? "Amigo secreto"}
    />
  );
}
