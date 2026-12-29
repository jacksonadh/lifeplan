import type { Metadata } from "next";
import { fetchUserWorkspaceData, getAuthenticatedContext } from "@/lib/data/queries";
import { getTodayISO } from "@/lib/utils";
import { HabitsClient } from "@/components/habits/habits-client";

export const metadata: Metadata = {
  title: "Hábitos",
};

export default async function HabitsPage() {
  const { supabase, user } = await getAuthenticatedContext();
  const { categories, goals, habits, habitLogs } = await fetchUserWorkspaceData(
    supabase,
    user.id
  );

  return (
    <HabitsClient
      habits={habits}
      habitLogs={habitLogs}
      categories={categories}
      goals={goals.filter((g) => !g.archived)}
      todayISO={getTodayISO()}
    />
  );
}
