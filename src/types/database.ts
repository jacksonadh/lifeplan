export type GoalPriority = "low" | "medium" | "high" | "critical";

export type GoalStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "paused"
  | "cancelled";

export type HabitFrequency = "daily" | "weekly" | "custom" | "biweekly" | "monthly";

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  default_planning_year: number | null;
  created_at: string;
  updated_at: string;
}

export interface PlanningYear {
  id: string;
  user_id: string;
  year: number;
  title: string;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string | null;
  name: string;
  slug: string | null;
  icon: string;
  color: string;
  is_default: boolean;
  created_at: string;
}

export interface GoalMilestone {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  completed: boolean;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  planning_year_id: string | null;
  category_id: string | null;
  title: string;
  description: string | null;
  notes: string | null;
  priority: GoalPriority;
  status: GoalStatus;
  start_date: string | null;
  due_date: string | null;
  progress: number;
  use_milestone_progress: boolean;
  target_amount?: number | null;
  current_amount?: number | null;
  seed_key?: string | null;
  archived: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  milestones?: GoalMilestone[];
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  goal_id: string | null;
  frequency: HabitFrequency;
  days_of_week: number[]; // 0 = Domingo ... 6 = Sábado
  weekly_target: number;
  monthly_target?: number | null;
  target_unit?: string | null;
  notes?: string | null;
  seed_key?: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  log_date: string; // YYYY-MM-DD
  completed: boolean;
  notes: string | null;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  goal_id: string | null;
  title: string;
  content: string;
  entry_type: "reflection" | "achievement" | "challenge" | "learning";
  recorded_at: string;
  created_at: string;
  updated_at: string;
  goal?: Pick<Goal, "id" | "title"> | null;
}

export interface DashboardSummary {
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  notStartedGoals: number;
  overdueGoals: number;
  overallProgress: number;
  habitsScheduledToday: number;
  habitsCompletedToday: number;
  habitCompletionRateToday: number;
  monthlyConsistencyRate: number;
  upcomingDeadlines: Goal[];
  monthlyEvolution: Array<{
    month: string;
    monthIndex: number;
    completedGoals: number;
    habitCompletions: number;
    consistencyRate: number;
  }>;
}
