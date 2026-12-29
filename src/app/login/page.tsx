import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginClient } from "@/components/auth/login-client";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse sua conta LifePlan com Google.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();

  return (
    <LoginClient
      configured={configured}
      errorCode={params.error ?? null}
      nextPath={params.next ?? "/"}
    />
  );
}
