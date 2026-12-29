"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAndReturnSafeError, type ActionResult } from "@/lib/errors";
import { habitSchema } from "@/lib/validation/schemas";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/habits");
  revalidatePath("/reports");
}

async function requireUser() {
  const supabase = await createClient();
  if (!supabase) throw new Error("UNAVAILABLE");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return { supabase, user };
}

export async function createHabit(input: unknown): Promise<ActionResult> {
  const parsed = habitSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const data = parsed.data;
    const days =
      data.frequency === "daily" ? [0, 1, 2, 3, 4, 5, 6] : data.days_of_week;

    const { error } = await supabase.from("habits").insert({
      user_id: user.id,
      title: data.title,
      description: data.description || null,
      category_id: data.category_id || null,
      goal_id: data.goal_id || null,
      frequency: data.frequency,
      days_of_week: days,
      weekly_target: data.frequency === "daily" ? 7 : data.weekly_target,
      active: data.active,
    });

    if (error) return logAndReturnSafeError("createHabit", error, "Não foi possível criar o hábito.");
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("createHabit", err, "Não foi possível criar o hábito.");
  }
}

export async function updateHabit(habitId: string, input: unknown): Promise<ActionResult> {
  const parsed = habitSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const data = parsed.data;
    const days =
      data.frequency === "daily" ? [0, 1, 2, 3, 4, 5, 6] : data.days_of_week;

    const { error } = await supabase
      .from("habits")
      .update({
        title: data.title,
        description: data.description || null,
        category_id: data.category_id || null,
        goal_id: data.goal_id || null,
        frequency: data.frequency,
        days_of_week: days,
        weekly_target: data.frequency === "daily" ? 7 : data.weekly_target,
        active: data.active,
      })
      .eq("id", habitId)
      .eq("user_id", user.id);

    if (error) return logAndReturnSafeError("updateHabit", error, "Não foi possível atualizar o hábito.");
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("updateHabit", err, "Não foi possível atualizar o hábito.");
  }
}

export async function deleteHabit(habitId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", habitId)
      .eq("user_id", user.id);
    if (error) return logAndReturnSafeError("deleteHabit", error, "Não foi possível excluir o hábito.");
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("deleteHabit", err, "Não foi possível excluir o hábito.");
  }
}

export async function toggleHabitLog(
  habitId: string,
  logDate: string,
  completed: boolean
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();

    if (completed) {
      const { error } = await supabase.from("habit_logs").upsert(
        {
          habit_id: habitId,
          user_id: user.id,
          log_date: logDate,
          completed: true,
        },
        { onConflict: "habit_id,log_date" }
      );
      if (error) return logAndReturnSafeError("toggleHabitLog", error, "Não foi possível registrar o hábito.");
    } else {
      const { error } = await supabase
        .from("habit_logs")
        .delete()
        .eq("habit_id", habitId)
        .eq("user_id", user.id)
        .eq("log_date", logDate);
      if (error) return logAndReturnSafeError("toggleHabitLog", error, "Não foi possível remover o registro do hábito.");
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("toggleHabitLog", err, "Não foi possível registrar o hábito.");
  }
}
