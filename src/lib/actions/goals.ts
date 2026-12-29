"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { calculateMilestoneProgress } from "@/lib/domain/calculations";
import { logAndReturnSafeError, type ActionResult } from "@/lib/errors";
import { goalSchema, milestoneSchema } from "@/lib/validation/schemas";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/goals");
  revalidatePath("/planning");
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

export async function createGoal(input: unknown): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const data = parsed.data;
    const progress = data.status === "completed" ? 100 : data.progress;

    const { data: inserted, error } = await supabase
      .from("goals")
      .insert({
        user_id: user.id,
        title: data.title,
        description: data.description || null,
        notes: data.notes || null,
        category_id: data.category_id || null,
        planning_year_id: data.planning_year_id || null,
        priority: data.priority,
        status: data.status,
        start_date: data.start_date || null,
        due_date: data.due_date || null,
        progress,
        use_milestone_progress: data.use_milestone_progress,
      })
      .select("id")
      .single();

    if (error) return logAndReturnSafeError("createGoal", error, "Não foi possível criar a meta.");
    revalidateAll();
    return { id: inserted.id };
  } catch (err) {
    return logAndReturnSafeError("createGoal", err, "Não foi possível criar a meta.");
  }
}

export async function updateGoal(goalId: string, input: unknown): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const data = parsed.data;
    const progress = data.status === "completed" ? 100 : data.progress;

    const { error } = await supabase
      .from("goals")
      .update({
        title: data.title,
        description: data.description || null,
        notes: data.notes || null,
        category_id: data.category_id || null,
        planning_year_id: data.planning_year_id || null,
        priority: data.priority,
        status: data.status,
        start_date: data.start_date || null,
        due_date: data.due_date || null,
        progress,
        use_milestone_progress: data.use_milestone_progress,
      })
      .eq("id", goalId)
      .eq("user_id", user.id);

    if (error) return logAndReturnSafeError("updateGoal", error, "Não foi possível atualizar a meta.");
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("updateGoal", err, "Não foi possível atualizar a meta.");
  }
}

export async function archiveGoal(goalId: string, archived: boolean): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("goals")
      .update({ archived })
      .eq("id", goalId)
      .eq("user_id", user.id);
    if (error) return logAndReturnSafeError("archiveGoal", error, "Não foi possível atualizar o arquivamento da meta.");
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("archiveGoal", err, "Não foi possível atualizar o arquivamento da meta.");
  }
}

export async function deleteGoal(goalId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("goals")
      .delete()
      .eq("id", goalId)
      .eq("user_id", user.id);
    if (error) return logAndReturnSafeError("deleteGoal", error, "Não foi possível excluir a meta.");
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("deleteGoal", err, "Não foi possível excluir a meta.");
  }
}

async function syncGoalProgressFromMilestones(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string,
  goalId: string
) {
  const { data: goal } = await supabase
    .from("goals")
    .select("use_milestone_progress, status")
    .eq("id", goalId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!goal || !goal.use_milestone_progress) return;

  const { data: milestones } = await supabase
    .from("goal_milestones")
    .select("completed")
    .eq("goal_id", goalId)
    .eq("user_id", userId);

  const computed = calculateMilestoneProgress(milestones ?? []);
  if (computed === null) return;

  let nextStatus = goal.status;
  if (computed === 100 && goal.status !== "cancelled") {
    nextStatus = "completed";
  } else if (computed > 0 && computed < 100 && goal.status === "not_started") {
    nextStatus = "in_progress";
  } else if (computed < 100 && goal.status === "completed") {
    nextStatus = "in_progress";
  }

  await supabase
    .from("goals")
    .update({ progress: computed, status: nextStatus })
    .eq("id", goalId)
    .eq("user_id", userId);
}

export async function createMilestone(goalId: string, input: unknown): Promise<ActionResult> {
  const parsed = milestoneSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Etapa inválida." };
  }

  try {
    const { supabase, user } = await requireUser();
    const { data: existing } = await supabase
      .from("goal_milestones")
      .select("sort_order")
      .eq("goal_id", goalId)
      .eq("user_id", user.id)
      .order("sort_order", { ascending: false })
      .limit(1);

    const nextOrder = existing && existing.length > 0 ? existing[0].sort_order + 1 : 0;

    const { error } = await supabase.from("goal_milestones").insert({
      goal_id: goalId,
      user_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      due_date: parsed.data.due_date || null,
      sort_order: nextOrder,
    });

    if (error) return logAndReturnSafeError("createMilestone", error, "Não foi possível criar a etapa.");
    await syncGoalProgressFromMilestones(supabase, user.id, goalId);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("createMilestone", err, "Não foi possível criar a etapa.");
  }
}

export async function toggleMilestone(
  milestoneId: string,
  goalId: string,
  completed: boolean
): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("goal_milestones")
      .update({
        completed,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq("id", milestoneId)
      .eq("user_id", user.id);

    if (error) return logAndReturnSafeError("toggleMilestone", error, "Não foi possível atualizar a etapa.");
    await syncGoalProgressFromMilestones(supabase, user.id, goalId);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("toggleMilestone", err, "Não foi possível atualizar a etapa.");
  }
}

export async function deleteMilestone(milestoneId: string, goalId: string): Promise<ActionResult> {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("goal_milestones")
      .delete()
      .eq("id", milestoneId)
      .eq("user_id", user.id);

    if (error) return logAndReturnSafeError("deleteMilestone", error, "Não foi possível excluir a etapa.");
    await syncGoalProgressFromMilestones(supabase, user.id, goalId);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("deleteMilestone", err, "Não foi possível excluir a etapa.");
  }
}
