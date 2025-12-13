import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { type DashboardGroup, loadDashboardGroups } from "@/lib/dashboard";
import DashboardClient from "./client";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect(`/signin?callbackUrl=/dashboard`);
  }

  const userId = session.user.id;

  const groups: DashboardGroup[] = await loadDashboardGroups(userId);

  return (
    <DashboardClient
      groups={groups}
      userName={session.user.name ?? session.user.email ?? "Amigo secreto"}
    />
  );
}
