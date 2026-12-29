import { MONTHS_SHORT_PT } from "@/lib/constants";
import { getTodayISO } from "@/lib/utils";
import type {
  DashboardSummary,
  Goal,
  GoalMilestone,
  Habit,
  HabitLog,
} from "@/types/database";

/**
 * Calcula o percentual de progresso (0 a 100) a partir das etapas de uma meta.
 * Retorna null quando não há etapas cadastradas.
 */
export function calculateMilestoneProgress(
  milestones: Pick<GoalMilestone, "completed">[] | undefined
): number | null {
  if (!milestones || milestones.length === 0) return null;
  const completedCount = milestones.filter((m) => m.completed).length;
  return Math.round((completedCount / milestones.length) * 100);
}

/**
 * Retorna o progresso efetivo de uma meta, considerando modo automático ou manual.
 */
export function getEffectiveGoalProgress(goal: Goal): number {
  if (goal.status === "completed") return 100;
  if (goal.use_milestone_progress && goal.milestones && goal.milestones.length > 0) {
    const milestoneProgress = calculateMilestoneProgress(goal.milestones);
    if (milestoneProgress !== null) return milestoneProgress;
  }
  return Math.max(0, Math.min(100, Math.round(goal.progress)));
}

/**
 * Indica se uma meta está atrasada em relação à data de referência.
 */
export function isGoalOverdue(goal: Goal, todayISO: string = getTodayISO()): boolean {
  if (goal.archived) return false;
  if (goal.status === "completed" || goal.status === "cancelled") return false;
  if (!goal.due_date) return false;
  return goal.due_date < todayISO;
}

/**
 * Indica se um hábito está previsto para a data informada.
 */
export function isHabitScheduledForDate(habit: Habit, dateISO: string): boolean {
  if (!habit.active) return false;
  if (habit.frequency === "daily") return true;
  if (habit.frequency === "monthly" || habit.frequency === "biweekly") {
    return false;
  }
  const date = new Date(`${dateISO}T12:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const dayOfWeek = date.getDay();
  if (habit.days_of_week && habit.days_of_week.length > 0) {
    return habit.days_of_week.includes(dayOfWeek);
  }
  return habit.frequency === "weekly";
}

/**
 * Calcula a sequência atual (streak) de conclusões de um hábito.
 * Para hábitos diários, exige dias consecutivos.
 * Para hábitos semanais/customizados, conta dias previstos consecutivos concluídos.
 */
export function calculateHabitStreak(
  habit: Habit,
  logs: HabitLog[],
  referenceDateISO: string = getTodayISO()
): number {
  const completedDates = new Set(
    logs
      .filter((log) => log.habit_id === habit.id && log.completed)
      .map((log) => log.log_date)
  );

  if (completedDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date(`${referenceDateISO}T12:00:00`);

  // Se hoje não foi concluído ainda, começa a contar a partir de ontem
  // para não zerar a sequência no meio do dia.
  const todayCompleted = completedDates.has(referenceDateISO);
  if (!todayCompleted) {
    cursor.setDate(cursor.getDate() - 1);
  }

  for (let i = 0; i < 366; i++) {
    const iso = getTodayISO(cursor);
    const scheduled = isHabitScheduledForDate(habit, iso);

    if (habit.frequency === "daily" || scheduled) {
      if (completedDates.has(iso)) {
        streak += 1;
      } else {
        break;
      }
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

/**
 * Calcula a taxa de consistência de hábitos (0 a 100) dentro de um mês específico.
 */
export function calculateMonthlyHabitConsistency(
  habits: Habit[],
  logs: HabitLog[],
  year: number,
  monthIndex: number, // 0..11
  todayISO: string = getTodayISO()
): number {
  const activeHabits = habits.filter((h) => h.active);
  if (activeHabits.length === 0) return 0;

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const completedMap = new Set(
    logs.filter((l) => l.completed).map((l) => `${l.habit_id}::${l.log_date}`)
  );

  let expectedTotal = 0;
  let completedTotal = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateISO = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    // Ignora datas futuras e datas anteriores à criação do hábito
    if (dateISO > todayISO) break;

    for (const habit of activeHabits) {
      const createdDate = habit.created_at ? habit.created_at.slice(0, 10) : "1970-01-01";
      if (dateISO < createdDate) continue;

      if (isHabitScheduledForDate(habit, dateISO)) {
        expectedTotal += 1;
        if (completedMap.has(`${habit.id}::${dateISO}`)) {
          completedTotal += 1;
        }
      }
    }
  }

  if (expectedTotal === 0) return 0;
  return Math.min(100, Math.round((completedTotal / expectedTotal) * 100));
}

/**
 * Agrega os indicadores reais do dashboard para o ano selecionado.
 */
export function buildDashboardSummary(params: {
  goals: Goal[];
  habits: Habit[];
  habitLogs: HabitLog[];
  year: number;
  todayISO?: string;
}): DashboardSummary {
  const { goals, habits, habitLogs, year } = params;
  const todayISO = params.todayISO ?? getTodayISO();
  const activeGoals = goals.filter((g) => !g.archived && g.status !== "cancelled");

  const totalGoals = activeGoals.length;
  const completedGoals = activeGoals.filter((g) => g.status === "completed").length;
  const inProgressGoals = activeGoals.filter((g) => g.status === "in_progress").length;
  const notStartedGoals = activeGoals.filter((g) => g.status === "not_started").length;
  const overdueGoals = activeGoals.filter((g) => isGoalOverdue(g, todayISO)).length;

  const overallProgress =
    totalGoals === 0
      ? 0
      : Math.round(
          activeGoals.reduce((acc, goal) => acc + getEffectiveGoalProgress(goal), 0) /
            totalGoals
        );

  const scheduledTodayHabits = habits.filter((h) => isHabitScheduledForDate(h, todayISO));
  const completedTodaySet = new Set(
    habitLogs
      .filter((l) => l.log_date === todayISO && l.completed)
      .map((l) => l.habit_id)
  );
  const habitsScheduledToday = scheduledTodayHabits.length;
  const habitsCompletedToday = scheduledTodayHabits.filter((h) =>
    completedTodaySet.has(h.id)
  ).length;
  const habitCompletionRateToday =
    habitsScheduledToday === 0
      ? 0
      : Math.round((habitsCompletedToday / habitsScheduledToday) * 100);

  const currentMonthIndex = new Date(`${todayISO}T12:00:00`).getMonth();
  const currentYear = new Date(`${todayISO}T12:00:00`).getFullYear();
  const monthlyConsistencyRate = calculateMonthlyHabitConsistency(
    habits,
    habitLogs,
    currentYear === year ? year : year,
    currentYear === year ? currentMonthIndex : 11,
    todayISO
  );

  const upcomingDeadlines = activeGoals
    .filter((g) => g.status !== "completed" && g.due_date)
    .sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))
    .slice(0, 5);

  const monthlyEvolution = MONTHS_SHORT_PT.map((month, idx) => {
    const monthPrefix = `${year}-${String(idx + 1).padStart(2, "0")}`;
    const completedInMonth = goals.filter(
      (g) => g.status === "completed" && (g.updated_at?.startsWith(monthPrefix) || g.due_date?.startsWith(monthPrefix))
    ).length;

    const habitCompletions = habitLogs.filter(
      (l) => l.completed && l.log_date.startsWith(monthPrefix)
    ).length;

    const consistencyRate = calculateMonthlyHabitConsistency(
      habits,
      habitLogs,
      year,
      idx,
      todayISO
    );

    return {
      month,
      monthIndex: idx,
      completedGoals: completedInMonth,
      habitCompletions,
      consistencyRate,
    };
  });

  return {
    totalGoals,
    completedGoals,
    inProgressGoals,
    notStartedGoals,
    overdueGoals,
    overallProgress,
    habitsScheduledToday,
    habitsCompletedToday,
    habitCompletionRateToday,
    monthlyConsistencyRate,
    upcomingDeadlines,
    monthlyEvolution,
  };
}

/**
 * Filtra metas por trimestre (1..4) ou mês (0..11) com base em due_date ou start_date.
 */
export function filterGoalsByPeriod(
  goals: Goal[],
  options: { quarter?: number | null; month?: number | null }
): Goal[] {
  return goals.filter((goal) => {
    const refDate = goal.due_date || goal.start_date;
    if (!refDate) return options.quarter == null && options.month == null;
    const monthIdx = Number(refDate.slice(5, 7)) - 1;
    if (Number.isNaN(monthIdx)) return false;

    if (options.month != null && monthIdx !== options.month) {
      return false;
    }
    if (options.quarter != null) {
      const q = Math.floor(monthIdx / 3) + 1;
      if (q !== options.quarter) return false;
    }
    return true;
  });
}

/**
 * Conta quantas vezes um hábito foi concluído na semana atual (segunda a domingo).
 */
export function countHabitLogsInWeek(
  habitId: string,
  logs: HabitLog[],
  referenceDateISO: string = getTodayISO()
): number {
  const ref = new Date(`${referenceDateISO}T12:00:00`);
  const day = ref.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const startISO = getTodayISO(monday);
  const endISO = getTodayISO(sunday);

  return logs.filter(
    (l) =>
      l.habit_id === habitId &&
      l.completed &&
      l.log_date >= startISO &&
      l.log_date <= endISO
  ).length;
}
