import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/data/queries";
import { OnboardingClient } from "@/components/onboarding/onboarding-client";

export const metadata: Metadata = {
  title: "Bem-vindo",
};

export default async function OnboardingPage() {
  const { user, profile } = await getAuthenticatedContext();

  if (profile?.onboarding_completed) {
    redirect("/");
  }

  const defaultName =
    profile?.name ??
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    "";

  return (
    <OnboardingClient
      defaultName={defaultName}
      defaultYear={new Date().getFullYear()}
    />
  );
}
