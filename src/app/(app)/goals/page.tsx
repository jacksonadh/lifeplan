import type { Metadata } from "next";
import { fetchUserWorkspaceData, getAuthenticatedContext } from "@/lib/data/queries";
import { GoalsClient } from "@/components/goals/goals-client";

export const metadata: Metadata = {
  title: "Metas",
};

export default async function GoalsPage() {
  const { supabase, user } = await getAuthenticatedContext();
  const { planningYears, categories, goals } = await fetchUserWorkspaceData(
    supabase,
    user.id
  );

  return (
    <GoalsClient
      initialGoals={goals}
      categories={categories}
      planningYears={planningYears}
    />
  );
}
