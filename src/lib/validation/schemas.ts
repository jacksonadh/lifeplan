import { z } from "zod";

export const goalSchema = z.object({
  title: z.string().trim().min(2, "Informe um título com pelo menos 2 caracteres.").max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  planning_year_id: z.string().uuid().optional().nullable(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  status: z
    .enum(["not_started", "in_progress", "completed", "paused", "cancelled"])
    .default("not_started"),
  start_date: z.string().optional().nullable(),
  due_date: z.string().optional().nullable(),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  use_milestone_progress: z.boolean().default(true),
});

export const milestoneSchema = z.object({
  title: z.string().trim().min(2, "Informe o título da etapa.").max(140),
  description: z.string().trim().max(500).optional().nullable(),
  due_date: z.string().optional().nullable(),
});

export const habitSchema = z.object({
  title: z.string().trim().min(2, "Informe o nome do hábito.").max(120),
  description: z.string().trim().max(500).optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  goal_id: z.string().uuid().optional().nullable(),
  frequency: z.enum(["daily", "weekly", "custom"]).default("daily"),
  days_of_week: z.array(z.number().int().min(0).max(6)).max(7).default([0, 1, 2, 3, 4, 5, 6]),
  weekly_target: z.coerce.number().int().min(1).max(7).default(7),
  active: z.boolean().default(true),
});

export const journalEntrySchema = z.object({
  title: z.string().trim().min(2, "Informe um título.").max(140),
  content: z.string().trim().min(5, "Escreva um pouco mais na sua anotação.").max(10000),
  entry_type: z
    .enum(["reflection", "achievement", "challenge", "learning"])
    .default("reflection"),
  goal_id: z.string().uuid().optional().nullable(),
  recorded_at: z.string().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  default_planning_year: z.coerce.number().int().min(2020).max(2100).optional(),
});

export const yearSchema = z.number().int().min(2020).max(2100);

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome com pelo menos 2 caracteres.").max(100),
  year: yearSchema,
  firstGoalTitle: z.string().trim().max(120).optional(),
  firstHabitTitle: z.string().trim().max(120).optional(),
  loadSamples: z.boolean().optional(),
});

export const planningYearSchema = z.object({
  year: z.coerce.number().int().min(2020).max(2100),
  title: z.string().trim().min(2, "Informe um título para o ano.").max(120),
});

export type GoalInput = z.infer<typeof goalSchema>;
export type MilestoneInput = z.infer<typeof milestoneSchema>;
export type HabitInput = z.infer<typeof habitSchema>;
export type JournalEntryInput = z.infer<typeof journalEntrySchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type PlanningYearInput = z.infer<typeof planningYearSchema>;
