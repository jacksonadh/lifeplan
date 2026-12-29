import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  PlanningYear,
  Profile,
} from "@/types/database";

export async function getAuthenticatedContext() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/login?error=not_configured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    profile: (profile as Profile | null) ?? null,
  };
}

export async function fetchUserWorkspaceData(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string
) {
  const [
    planningYearsRes,
    categoriesRes,
    goalsRes,
    habitsRes,
    habitLogsRes,
  ] = await Promise.all([
    supabase
      .from("planning_years")
      .select("*")
      .eq("user_id", userId)
      .order("year", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .or(`is_default.eq.true,user_id.eq.${userId}`)
      .order("is_default", { ascending: false })
      .order("name", { ascending: true }),
    supabase
      .from("goals")
      .select("*, category:categories(*), milestones:goal_milestones(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("habits")
      .select("*, category:categories(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", userId)
      .order("log_date", { ascending: false }),
  ]);

  const planningYears = (planningYearsRes.data ?? []) as PlanningYear[];
  const categories = (categoriesRes.data ?? []) as Category[];
  const goals = ((goalsRes.data ?? []) as Goal[]).map((goal) => ({
    ...goal,
    milestones: (goal.milestones ?? []).sort(
      (a, b) => a.sort_order - b.sort_order
    ),
  }));
  const habits = (habitsRes.data ?? []) as Habit[];
  const habitLogs = (habitLogsRes.data ?? []) as HabitLog[];

  return {
    planningYears,
    categories,
    goals,
    habits,
    habitLogs,
  };
}

export async function fetchJournalEntries(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string
): Promise<JournalEntry[]> {
  const { data } = await supabase
    .from("journal_entries")
    .select("*, goal:goals(id, title)")
    .eq("user_id", userId)
    .order("recorded_at", { ascending: false });

  return (data ?? []) as JournalEntry[];
}
