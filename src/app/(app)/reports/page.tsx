import type { Metadata } from "next";
import { fetchUserWorkspaceData, getAuthenticatedContext } from "@/lib/data/queries";
import { buildDashboardSummary } from "@/lib/domain/calculations";
import { getTodayISO } from "@/lib/utils";
import { ReportsClient } from "@/components/reports/reports-client";

export const metadata: Metadata = {
  title: "Relatórios",
};

export default async function ReportsPage() {
  const { supabase, user } = await getAuthenticatedContext();
  const { planningYears, goals, habits, habitLogs, categories } =
    await fetchUserWorkspaceData(supabase, user.id);

  const activeYearObj =
    planningYears.find((y) => y.is_active) ?? planningYears[0] ?? null;
  const selectedYear = activeYearObj?.year ?? new Date().getFullYear();

  const yearGoals = activeYearObj
    ? goals.filter(
        (g) => g.planning_year_id === activeYearObj.id || g.planning_year_id === null
      )
    : goals;

  const summary = buildDashboardSummary({
    goals: yearGoals,
    habits,
    habitLogs,
    year: selectedYear,
    todayISO: getTodayISO(),
  });

  return (
    <ReportsClient
      selectedYear={selectedYear}
      summary={summary}
      goals={yearGoals}
      habits={habits}
      habitLogs={habitLogs}
      categories={categories}
    />
  );
}
