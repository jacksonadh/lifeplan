import type { Metadata } from "next";
import { fetchUserWorkspaceData, getAuthenticatedContext } from "@/lib/data/queries";
import { PlanningClient } from "@/components/planning/planning-client";

export const metadata: Metadata = {
  title: "Planejamento",
};

export default async function PlanningPage() {
  const { supabase, user } = await getAuthenticatedContext();
  const { planningYears, goals } = await fetchUserWorkspaceData(supabase, user.id);

  return (
    <PlanningClient
      planningYears={planningYears}
      goals={goals.filter((g) => !g.archived)}
    />
  );
}
