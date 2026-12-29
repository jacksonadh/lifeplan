import { describe, expect, it } from "vitest";
import {
  buildDashboardSummary,
  calculateHabitStreak,
  calculateMilestoneProgress,
  calculateMonthlyHabitConsistency,
  countHabitLogsInWeek,
  filterGoalsByPeriod,
  getEffectiveGoalProgress,
  isGoalOverdue,
  isHabitScheduledForDate,
} from "./calculations";
import type { Goal, Habit, HabitLog } from "@/types/database";

const baseGoal: Goal = {
  id: "g1",
  user_id: "u1",
  planning_year_id: "py1",
  category_id: "c1",
  title: "Conseguir emprego pleno",
  description: null,
  notes: null,
  priority: "high",
  status: "in_progress",
  start_date: "2026-01-01",
  due_date: "2026-06-30",
  progress: 20,
  use_milestone_progress: true,
  archived: false,
  created_at: "2026-01-01T10:00:00Z",
  updated_at: "2026-01-10T10:00:00Z",
  milestones: [],
};

const baseHabit: Habit = {
  id: "h1",
  user_id: "u1",
  title: "Devocional diário",
  description: null,
  category_id: "c1",
  goal_id: null,
  frequency: "daily",
  days_of_week: [0, 1, 2, 3, 4, 5, 6],
  weekly_target: 7,
  active: true,
  created_at: "2026-05-01T08:00:00Z",
  updated_at: "2026-05-01T08:00:00Z",
};

describe("calculateMilestoneProgress", () => {
  it("returns null when there are no milestones", () => {
    expect(calculateMilestoneProgress([])).toBeNull();
    expect(calculateMilestoneProgress(undefined)).toBeNull();
  });

  it("calculates rounded percentage accurately", () => {
    expect(
      calculateMilestoneProgress([
        { completed: true },
        { completed: true },
        { completed: false },
      ])
    ).toBe(67);
    expect(
      calculateMilestoneProgress([{ completed: true }, { completed: true }])
    ).toBe(100);
  });
});

describe("getEffectiveGoalProgress", () => {
  it("returns 100 for completed goals", () => {
    expect(getEffectiveGoalProgress({ ...baseGoal, status: "completed", progress: 40 })).toBe(100);
  });

  it("prefers milestones when use_milestone_progress is true", () => {
    const goal: Goal = {
      ...baseGoal,
      progress: 10,
      use_milestone_progress: true,
      milestones: [
        {
          id: "m1",
          goal_id: "g1",
          user_id: "u1",
          title: "Etapa 1",
          description: null,
          due_date: null,
          completed: true,
          completed_at: null,
          sort_order: 0,
          created_at: "",
        },
        {
          id: "m2",
          goal_id: "g1",
          user_id: "u1",
          title: "Etapa 2",
          description: null,
          due_date: null,
          completed: false,
          completed_at: null,
          sort_order: 1,
          created_at: "",
        },
      ],
    };
    expect(getEffectiveGoalProgress(goal)).toBe(50);
  });

  it("uses manual progress when use_milestone_progress is false", () => {
    expect(
      getEffectiveGoalProgress({
        ...baseGoal,
        progress: 75,
        use_milestone_progress: false,
      })
    ).toBe(75);
  });
});

describe("isGoalOverdue", () => {
  it("detects overdue active goals", () => {
    expect(isGoalOverdue({ ...baseGoal, due_date: "2026-05-01" }, "2026-05-10")).toBe(true);
    expect(isGoalOverdue({ ...baseGoal, due_date: "2026-05-10" }, "2026-05-10")).toBe(false);
    expect(
      isGoalOverdue({ ...baseGoal, due_date: "2026-05-01", status: "completed" }, "2026-05-10")
    ).toBe(false);
    expect(
      isGoalOverdue({ ...baseGoal, due_date: "2026-05-01", archived: true }, "2026-05-10")
    ).toBe(false);
  });
});

describe("habit scheduling & streak", () => {
  it("checks custom days of week correctly", () => {
    const habit: Habit = {
      ...baseHabit,
      frequency: "custom",
      days_of_week: [1, 3, 5], // Mon, Wed, Fri
    };
    // 2026-05-04 is Monday
    expect(isHabitScheduledForDate(habit, "2026-05-04")).toBe(true);
    // 2026-05-05 is Tuesday
    expect(isHabitScheduledForDate(habit, "2026-05-05")).toBe(false);
  });

  it("calculates consecutive daily streak accurately", () => {
    const logs: HabitLog[] = [
      { id: "1", habit_id: "h1", user_id: "u1", log_date: "2026-05-05", completed: true, notes: null, created_at: "" },
      { id: "2", habit_id: "h1", user_id: "u1", log_date: "2026-05-04", completed: true, notes: null, created_at: "" },
      { id: "3", habit_id: "h1", user_id: "u1", log_date: "2026-05-03", completed: true, notes: null, created_at: "" },
    ];
    expect(calculateHabitStreak(baseHabit, logs, "2026-05-05")).toBe(3);
    // Even before marking today (2026-05-06), streak from yesterday remains 3
    expect(calculateHabitStreak(baseHabit, logs, "2026-05-06")).toBe(3);
    // After missing 2026-05-06, on 2026-05-07 streak resets to 0
    expect(calculateHabitStreak(baseHabit, logs, "2026-05-07")).toBe(0);
  });

  it("calculates monthly consistency rate", () => {
    const logs: HabitLog[] = [
      { id: "1", habit_id: "h1", user_id: "u1", log_date: "2026-05-01", completed: true, notes: null, created_at: "" },
      { id: "2", habit_id: "h1", user_id: "u1", log_date: "2026-05-02", completed: true, notes: null, created_at: "" },
    ];
    // May 1 to May 4 = 4 expected days, 2 completed => 50%
    expect(calculateMonthlyHabitConsistency([baseHabit], logs, 2026, 4, "2026-05-04")).toBe(50);
  });

  it("counts habit logs within the current week", () => {
    const logs: HabitLog[] = [
      { id: "1", habit_id: "h1", user_id: "u1", log_date: "2026-05-04", completed: true, notes: null, created_at: "" }, // Mon
      { id: "2", habit_id: "h1", user_id: "u1", log_date: "2026-05-06", completed: true, notes: null, created_at: "" }, // Wed
      { id: "3", habit_id: "h1", user_id: "u1", log_date: "2026-05-03", completed: true, notes: null, created_at: "" }, // Prev Sun
    ];
    expect(countHabitLogsInWeek("h1", logs, "2026-05-07")).toBe(2);
  });
});

describe("filterGoalsByPeriod & buildDashboardSummary", () => {
  const goals: Goal[] = [
    { ...baseGoal, id: "g1", status: "completed", progress: 100, due_date: "2026-02-15" },
    { ...baseGoal, id: "g2", status: "in_progress", progress: 50, due_date: "2026-04-20" },
    { ...baseGoal, id: "g3", status: "not_started", progress: 0, due_date: "2026-10-10" },
  ];

  it("filters goals by quarter and month", () => {
    expect(filterGoalsByPeriod(goals, { quarter: 1 }).map((g) => g.id)).toEqual(["g1"]);
    expect(filterGoalsByPeriod(goals, { quarter: 2 }).map((g) => g.id)).toEqual(["g2"]);
    expect(filterGoalsByPeriod(goals, { month: 9 }).map((g) => g.id)).toEqual(["g3"]);
  });

  it("builds accurate dashboard summary without fake data", () => {
    const logs: HabitLog[] = [
      { id: "1", habit_id: "h1", user_id: "u1", log_date: "2026-05-05", completed: true, notes: null, created_at: "" },
    ];
    const summary = buildDashboardSummary({
      goals,
      habits: [baseHabit],
      habitLogs: logs,
      year: 2026,
      todayISO: "2026-05-05",
    });

    expect(summary.totalGoals).toBe(3);
    expect(summary.completedGoals).toBe(1);
    expect(summary.inProgressGoals).toBe(1);
    expect(summary.notStartedGoals).toBe(1);
    expect(summary.overdueGoals).toBe(1); // g2 due 2026-04-20
    expect(summary.overallProgress).toBe(50); // (100+50+0)/3
    expect(summary.habitsScheduledToday).toBe(1);
    expect(summary.habitsCompletedToday).toBe(1);
    expect(summary.habitCompletionRateToday).toBe(100);
    expect(summary.monthlyEvolution).toHaveLength(12);
    expect(summary.monthlyEvolution[4].habitCompletions).toBe(1);
  });
});
