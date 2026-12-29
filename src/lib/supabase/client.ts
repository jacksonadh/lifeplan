import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv, isSupabaseConfigured } from "./config";

export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Serviço de autenticação indisponível no momento.");
  }
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url!, anonKey!);
}
