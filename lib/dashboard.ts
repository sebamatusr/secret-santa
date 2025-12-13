import { and, desc, eq, inArray } from "drizzle-orm";

import { db as defaultDb } from "@/db";
import { assignments, groupMembers, groups, users } from "@/db/schema";

export type DashboardGroup = {
  id: string;
  name: string;
  description: string | null;
  joinCode: string;
  drawnAt: string | null;
  isOwner: boolean;
  memberCount: number;
  receiverName: string | null;
  members?: string[];
};

type DbClient = typeof defaultDb;

export async function loadDashboardGroups(userId: string, db: DbClient = defaultDb) {
  const memberships = await db.query.groupMembers.findMany({
    where: (table, { eq: eqHelper }) => eqHelper(table.userId, userId),
  });

  const groupIds = memberships.map((membership) => membership.groupId);

  if (groupIds.length === 0) {
    return [] as DashboardGroup[];
  }

  const userGroups = await db.query.groups.findMany({
    where: (table, { inArray: inArrayHelper }) =>
      inArrayHelper(table.id, groupIds),
    orderBy: (table, { desc: descHelper }) => descHelper(table.createdAt),
  });

  const memberRows = await db
    .select({ groupId: groupMembers.groupId, userId: groupMembers.userId })
    .from(groupMembers)
    .where(inArray(groupMembers.groupId, groupIds));

  const memberCounts = memberRows.reduce<Record<string, number>>(
    (counts, row) => {
      counts[row.groupId] = (counts[row.groupId] ?? 0) + 1;
      return counts;
    },
    {},
  );

  const memberIds = Array.from(new Set(memberRows.map((row) => row.userId)));
  const memberUsers =
    memberIds.length > 0
      ? await db
          .select({
            id: users.id,
            username: users.username,
          })
          .from(users)
          .where(inArray(users.id, memberIds))
      : [];

  const memberNameById = memberUsers.reduce<Record<string, string>>((map, user) => {
    map[user.id] = user.username;
    return map;
  }, {});

  const membersByGroup = memberRows.reduce<Record<string, string[]>>(
    (list, row) => {
      const username = memberNameById[row.userId];
      if (!username) {
        return list;
      }
      (list[row.groupId] ??= []).push(username);
      return list;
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

  const groupsForDashboard: DashboardGroup[] = userGroups.map((group) => {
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
      receiverName: assignment
        ? memberNameById[assignment.receiverId] ?? null
        : null,
      members: group.ownerId === userId ? membersByGroup[group.id] ?? [] : undefined,
    };
  });

  return groupsForDashboard;
}
