import type { Metadata } from "next";
import { fetchUserWorkspaceData, getAuthenticatedContext } from "@/lib/data/queries";
import { ProfileClient } from "@/components/profile/profile-client";

export const metadata: Metadata = {
  title: "Perfil",
};

export default async function ProfilePage() {
  const { supabase, user, profile } = await getAuthenticatedContext();
  const { planningYears, goals, habits } = await fetchUserWorkspaceData(
    supabase,
    user.id
  );

  return (
    <ProfileClient
      profile={profile}
      userEmail={user.email ?? ""}
      planningYears={planningYears}
      goalsCount={goals.length}
      habitsCount={habits.length}
    />
  );
}
