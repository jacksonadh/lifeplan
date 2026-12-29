"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAndReturnSafeError, type ActionResult } from "@/lib/errors";
import { journalEntrySchema } from "@/lib/validation/schemas";

async function requireUser() {
  const supabase = await createClient();
  if (!supabase) throw new Error("UNAVAILABLE");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return { supabase, user };
}

export async function createJournalEntry(input: unknown): Promise<ActionResult> {
  const parsed = journalEntrySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const data = parsed.data;
    const { error } = await supabase.from("journal_entries").insert({
      user_id: user.id,
      title: data.title,
      content: data.content,
      entry_type: data.entry_type,
      goal_id: data.goal_id || null,
      recorded_at: data.recorded_at || new Date().toISOString(),
    });
    if (error) return logAndReturnSafeError("createJournalEntry", error, "Não foi possível salvar o registro.");
    revalidatePath("/journal");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("createJournalEntry", err, "Não foi possível salvar o registro.");
  }
}

export async function updateJournalEntry(entryId: string, input: unknown): Promise<ActionResult> {
  const parsed = journalEntrySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const data = parsed.data;
    const { error } = await supabase
      .from("journal_entries")
      .update({
        title: data.title,
        content: data.content,
        entry_type: data.entry_type,
        goal_id: data.goal_id || null,
      })
      .eq("id", entryId)
      .eq("user_id", user.id);
    if (error) return logAndReturnSafeError("updateJournalEntry", error, "Não foi possível atualizar o registro.");
    revalidatePath("/journal");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("updateJournalEntry", err, "Não foi possível atualizar o registro.");
  }
}

export async function deleteJournalEntry(entryId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", entryId)
      .eq("user_id", user.id);
    if (error) return logAndReturnSafeError("deleteJournalEntry", error, "Não foi possível excluir o registro.");
    revalidatePath("/journal");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("deleteJournalEntry", err, "Não foi possível excluir o registro.");
  }
}
