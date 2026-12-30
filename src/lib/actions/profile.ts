"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SAMPLE_STARTER_GOALS, SAMPLE_STARTER_HABITS } from "@/lib/constants";
import { logAndReturnSafeError, type ActionResult } from "@/lib/errors";
import {
  onboardingSchema,
  planningYearSchema,
  profileSchema,
  yearSchema,
  type OnboardingInput,
} from "@/lib/validation/schemas";

async function requireUser() {
  const supabase = await createClient();
  if (!supabase) throw new Error("UNAVAILABLE");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return { supabase, user };
}

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }

  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("profiles")
      .update({
        name: parsed.data.name,
        ...(parsed.data.default_planning_year
          ? { default_planning_year: parsed.data.default_planning_year }
          : {}),
      })
      .eq("id", user.id);
    if (error) return logAndReturnSafeError("updateProfile", error, "Não foi possível salvar o perfil.");
    revalidatePath("/");
    revalidatePath("/profile");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("updateProfile", err, "Não foi possível salvar o perfil.");
  }
}

export async function createPlanningYear(input: unknown): Promise<ActionResult> {
  const parsed = planningYearSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ano inválido." };
  }

  try {
    const { supabase, user } = await requireUser();
    await supabase
      .from("planning_years")
      .update({ is_active: false })
      .eq("user_id", user.id);

    const { data, error } = await supabase
      .from("planning_years")
      .upsert(
        {
          user_id: user.id,
          year: parsed.data.year,
          title: parsed.data.title,
          is_active: true,
        },
        { onConflict: "user_id,year" }
      )
      .select("id")
      .single();

    if (error) return logAndReturnSafeError("createPlanningYear", error, "Não foi possível criar o ano de planejamento.");

    await supabase
      .from("profiles")
      .update({ default_planning_year: parsed.data.year })
      .eq("id", user.id);

    revalidatePath("/");
    revalidatePath("/planning");
    revalidatePath("/profile");
    return { id: data.id };
  } catch (err) {
    return logAndReturnSafeError("createPlanningYear", err, "Não foi possível criar o ano de planejamento.");
  }
}

export async function setActivePlanningYear(yearId: string, year: number): Promise<ActionResult> {
  if (!yearSchema.safeParse(year).success) return { error: "Ano inválido." };

  try {
    const { supabase, user } = await requireUser();
    await supabase
      .from("planning_years")
      .update({ is_active: false })
      .eq("user_id", user.id);

    const { error } = await supabase
      .from("planning_years")
      .update({ is_active: true })
      .eq("id", yearId)
      .eq("user_id", user.id);

    if (error) return logAndReturnSafeError("setActivePlanningYear", error, "Não foi possível alterar o ano de planejamento.");

    await supabase
      .from("profiles")
      .update({ default_planning_year: year })
      .eq("id", user.id);

    revalidatePath("/");
    revalidatePath("/planning");
    revalidatePath("/goals");
    revalidatePath("/profile");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("setActivePlanningYear", err, "Não foi possível alterar o ano de planejamento.");
  }
}

export async function completeOnboarding(input: OnboardingInput): Promise<ActionResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };
  }
  const payload = parsed.data;

  try {
    const { supabase, user } = await requireUser();

    await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        name: payload.name,
        email: user.email ?? null,
        avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
        onboarding_completed: true,
        default_planning_year: payload.year,
      });

    await supabase
      .from("planning_years")
      .update({ is_active: false })
      .eq("user_id", user.id);

    const { data: planningYear, error: pyError } = await supabase
      .from("planning_years")
      .upsert(
        {
          user_id: user.id,
          year: payload.year,
          title: `Planejamento ${payload.year}`,
          is_active: true,
        },
        { onConflict: "user_id,year" }
      )
      .select("id")
      .single();

    if (pyError) return logAndReturnSafeError("completeOnboarding", pyError, "Não foi possível concluir a configuração inicial.");

    if (payload.loadSamples) {
      await seedStarterDataForUser(supabase, user.id, planningYear.id, payload.year);
    } else {
      if (payload.firstGoalTitle && payload.firstGoalTitle.length >= 2) {
        await supabase.from("goals").insert({
          user_id: user.id,
          planning_year_id: planningYear.id,
          title: payload.firstGoalTitle,
          status: "in_progress",
          priority: "high",
          progress: 0,
          use_milestone_progress: true,
        });
      }
      if (payload.firstHabitTitle && payload.firstHabitTitle.length >= 2) {
        await supabase.from("habits").insert({
          user_id: user.id,
          title: payload.firstHabitTitle,
          frequency: "daily",
          days_of_week: [0, 1, 2, 3, 4, 5, 6],
          weekly_target: 7,
          active: true,
        });
      }
    }

    revalidatePath("/");
    revalidatePath("/goals");
    revalidatePath("/habits");
    revalidatePath("/planning");
    revalidatePath("/profile");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("completeOnboarding", err, "Não foi possível concluir a configuração inicial.");
  }
}

export async function loadSampleStarterData(planningYearId: string, year: number): Promise<ActionResult> {
  if (!yearSchema.safeParse(year).success) return { error: "Ano inválido." };

  try {
    const { supabase, user } = await requireUser();
    await seedStarterDataForUser(supabase, user.id, planningYearId, year);
    revalidatePath("/");
    revalidatePath("/goals");
    revalidatePath("/habits");
    revalidatePath("/planning");
    return { ok: true };
  } catch (err) {
    return logAndReturnSafeError("loadSampleStarterData", err, "Não foi possível carregar os exemplos.");
  }
}

async function seedStarterDataForUser(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string,
  planningYearId: string,
  year: number
) {
  const { data: categories } = await supabase
    .from("categories")
    .select("id, slug")
    .eq("is_default", true);

  const catMap = new Map<string, string>();
  for (const cat of categories ?? []) {
    if (cat.slug) catMap.set(cat.slug, cat.id);
  }

  for (const [idx, item] of SAMPLE_STARTER_GOALS.entries()) {
    const dueMonth = String(Math.min(12, 6 + idx * 3)).padStart(2, "0");
    const { data: goal } = await supabase
      .from("goals")
      .insert({
        user_id: userId,
        planning_year_id: planningYearId,
        category_id: catMap.get(item.categorySlug) ?? null,
        title: item.title,
        description: item.description,
        priority: item.priority,
        status: idx === 0 ? "in_progress" : "not_started",
        start_date: `${year}-01-01`,
        due_date: `${year}-${dueMonth}-28`,
        progress: 0,
        use_milestone_progress: true,
      })
      .select("id")
      .single();

    if (goal) {
      await supabase.from("goal_milestones").insert(
        item.milestones.map((title, order) => ({
          goal_id: goal.id,
          user_id: userId,
          title,
          sort_order: order,
        }))
      );
    }
  }

  await supabase.from("habits").insert(
    SAMPLE_STARTER_HABITS.map((item) => ({
      user_id: userId,
      category_id: catMap.get(item.categorySlug) ?? null,
      title: item.title,
      description: item.description,
      frequency: item.frequency,
      days_of_week: [...item.days_of_week],
      weekly_target: item.weekly_target,
      active: true,
    }))
  );
}
