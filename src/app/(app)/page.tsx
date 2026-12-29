import type { Metadata } from "next";
import { fetchUserWorkspaceData, getAuthenticatedContext } from "@/lib/data/queries";
import { buildDashboardSummary, isHabitScheduledForDate } from "@/lib/domain/calculations";
import { getTodayISO } from "@/lib/utils";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "Início",
};

export default async function DashboardPage() {
  const { supabase, user, profile } = await getAuthenticatedContext();
  const { planningYears, goals, habits, habitLogs } = await fetchUserWorkspaceData(
    supabase,
    user.id
  );

  const activeYearObj =
    planningYears.find((y) => y.is_active) ?? planningYears[0] ?? null;
  const selectedYear = activeYearObj?.year ?? new Date().getFullYear();

  const yearGoals = activeYearObj
    ? goals.filter(
        (g) =>
          g.planning_year_id === activeYearObj.id || g.planning_year_id === null
      )
    : goals;

  const todayISO = getTodayISO();
  const summary = buildDashboardSummary({
    goals: yearGoals,
    habits,
    habitLogs,
    year: selectedYear,
    todayISO,
  });

  const todayHabits = habits.filter((h) => isHabitScheduledForDate(h, todayISO));
  const completedTodayIds = habitLogs
    .filter((l) => l.log_date === todayISO && l.completed)
    .map((l) => l.habit_id);

  return (
    <DashboardClient
      userName={profile?.name?.split(" ")[0] ?? null}
      selectedYear={selectedYear}
      summary={summary}
      todayHabits={todayHabits}
      completedTodayIds={completedTodayIds}
      todayISO={todayISO}
    />
  );
}
