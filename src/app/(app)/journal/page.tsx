import type { Metadata } from "next";
import {
  fetchJournalEntries,
  fetchUserWorkspaceData,
  getAuthenticatedContext,
} from "@/lib/data/queries";
import { JournalClient } from "@/components/journal/journal-client";

export const metadata: Metadata = {
  title: "Diário",
};

export default async function JournalPage() {
  const { supabase, user } = await getAuthenticatedContext();
  const [entries, workspace] = await Promise.all([
    fetchJournalEntries(supabase, user.id),
    fetchUserWorkspaceData(supabase, user.id),
  ]);

  return (
    <JournalClient
      entries={entries}
      goals={workspace.goals.filter((g) => !g.archived)}
    />
  );
}
