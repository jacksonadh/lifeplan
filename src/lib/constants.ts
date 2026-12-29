import type { GoalPriority, GoalStatus, HabitFrequency } from "@/types/database";

export const APP_NAME = "LifePlan";
export const BRAND_NAME = "Código Primordial";
export const BRAND_URL = "https://www.codigoprimordial.com/";
export const APP_URL = "https://lifeplan.codigoprimordial.com";

export const DEFAULT_CATEGORIES = [
  { name: "Espiritualidade", slug: "espiritualidade", icon: "sparkles", color: "#8b5cf6" },
  { name: "Saúde", slug: "saude", icon: "heart-pulse", color: "#10b981" },
  { name: "Família e relacionamentos", slug: "familia", icon: "users", color: "#f43f5e" },
  { name: "Educação", slug: "educacao", icon: "graduation-cap", color: "#3b82f6" },
  { name: "Carreira", slug: "carreira", icon: "briefcase", color: "#0ea5e9" },
  { name: "Finanças", slug: "financas", icon: "wallet", color: "#eab308" },
  { name: "Pessoal", slug: "pessoal", icon: "compass", color: "#14b8a6" },
  { name: "Material", slug: "material", icon: "home", color: "#f97316" },
  { name: "Outros", slug: "outros", icon: "tag", color: "#64748b" },
] as const;

export const GOAL_STATUS_META: Record<
  GoalStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  not_started: {
    label: "Não iniciada",
    badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    dotClass: "bg-slate-400",
  },
  in_progress: {
    label: "Em andamento",
    badgeClass: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    dotClass: "bg-sky-500",
  },
  completed: {
    label: "Concluída",
    badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
    dotClass: "bg-emerald-500",
  },
  paused: {
    label: "Pausada",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    dotClass: "bg-amber-500",
  },
  cancelled: {
    label: "Cancelada",
    badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
    dotClass: "bg-rose-500",
  },
};

export const GOAL_PRIORITY_META: Record<
  GoalPriority,
  { label: string; badgeClass: string }
> = {
  low: {
    label: "Baixa",
    badgeClass: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },
  medium: {
    label: "Média",
    badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },
  high: {
    label: "Alta",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  },
  critical: {
    label: "Essencial",
    badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
  },
};

export const HABIT_FREQUENCY_LABELS: Record<HabitFrequency, string> = {
  daily: "Diário",
  weekly: "Semanal",
  custom: "Dias específicos",
  biweekly: "Quinzenal",
  monthly: "Mensal",
};

export const JOURNAL_TYPE_META = {
  reflection: { label: "Reflexão", color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
  achievement: { label: "Conquista", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300" },
  challenge: { label: "Dificuldade", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300" },
  learning: { label: "Aprendizado", color: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300" },
} as const;

export const WEEKDAYS = [
  { value: 0, short: "Dom", label: "Domingo" },
  { value: 1, short: "Seg", label: "Segunda" },
  { value: 2, short: "Ter", label: "Terça" },
  { value: 3, short: "Qua", label: "Quarta" },
  { value: 4, short: "Qui", label: "Quinta" },
  { value: 5, short: "Sex", label: "Sexta" },
  { value: 6, short: "Sáb", label: "Sábado" },
] as const;

export const MONTHS_SHORT_PT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
] as const;

export const SAMPLE_STARTER_GOALS = [
  {
    title: "Conseguir um emprego como desenvolvedor pleno",
    description:
      "Evoluir conhecimentos técnicos, portfólio e preparação para conquistar uma nova oportunidade.",
    categorySlug: "carreira",
    priority: "high" as GoalPriority,
    milestones: [
      "Atualizar currículo",
      "Estudar arquitetura de software",
      "Desenvolver projeto para portfólio",
      "Participar de entrevistas",
      "Conquistar uma oportunidade",
    ],
  },
  {
    title: "Manter rotina consistente de exercícios",
    description:
      "Cuidar da saúde física com treinos regulares ao longo de todo o ano.",
    categorySlug: "saude",
    priority: "high" as GoalPriority,
    milestones: [
      "Definir plano de treino semanal",
      "Completar primeiro mês sem faltas",
      "Realizar check-up preventivo",
    ],
  },
  {
    title: "Ler 12 livros no ano",
    description: "Dedicar tempo semanal à leitura de desenvolvimento pessoal, fé e tecnologia.",
    categorySlug: "educacao",
    priority: "medium" as GoalPriority,
    milestones: [
      "Listar os 12 livros prioritários",
      "Concluir 3 livros no 1º trimestre",
      "Concluir 6 livros no 1º semestre",
      "Concluir 12 livros até dezembro",
    ],
  },
] as const;

export const SAMPLE_STARTER_HABITS = [
  {
    title: "Devocional diário",
    description: "Leitura e reflexão logo no início do dia.",
    categorySlug: "espiritualidade",
    frequency: "daily" as HabitFrequency,
    days_of_week: [0, 1, 2, 3, 4, 5, 6],
    weekly_target: 7,
  },
  {
    title: "Exercícios físicos",
    description: "Treino de força ou corrida de 40 minutos.",
    categorySlug: "saude",
    frequency: "custom" as HabitFrequency,
    days_of_week: [1, 3, 5],
    weekly_target: 3,
  },
  {
    title: "Leitura",
    description: "Ler pelo menos 20 páginas antes de dormir.",
    categorySlug: "educacao",
    frequency: "custom" as HabitFrequency,
    days_of_week: [1, 2, 4, 6],
    weekly_target: 4,
  },
  {
    title: "Estudo de violão",
    description: "Praticar acordes, ritmo e repertório.",
    categorySlug: "pessoal",
    frequency: "custom" as HabitFrequency,
    days_of_week: [2, 6],
    weekly_target: 2,
  },
] as const;
