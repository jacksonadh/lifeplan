-- ==============================================================================
-- LifePlan (Código Primordial) — Schema Extensions for 2027 Personal Plan
-- Idempotent migration reusing existing tables without duplication.
-- ==============================================================================

-- 1. Planning Years metadata (description, start_date, end_date)
alter table public.planning_years
  add column if not exists description text,
  add column if not exists start_date date,
  add column if not exists end_date date;

-- 2. Goals: stable seed key + optional financial tracking (no fictitious values)
alter table public.goals
  add column if not exists seed_key text,
  add column if not exists target_amount numeric(12, 2),
  add column if not exists current_amount numeric(12, 2);

create unique index if not exists idx_goals_user_seed_key
  on public.goals(user_id, seed_key)
  where seed_key is not null;

-- 3. Goal Milestones: stable seed key for idempotent seeding
alter table public.goal_milestones
  add column if not exists seed_key text;

create unique index if not exists idx_goal_milestones_goal_seed_key
  on public.goal_milestones(goal_id, seed_key)
  where seed_key is not null;

-- 4. Habits: support monthly & biweekly frequencies, stable seed key, units and notes
alter table public.habits
  drop constraint if exists habits_frequency_check;

alter table public.habits
  add constraint habits_frequency_check
  check (frequency in ('daily', 'weekly', 'custom', 'biweekly', 'monthly'));

alter table public.habits
  add column if not exists seed_key text,
  add column if not exists monthly_target integer check (monthly_target is null or (monthly_target >= 1 and monthly_target <= 31)),
  add column if not exists target_unit text,
  add column if not exists notes text;

create unique index if not exists idx_habits_user_seed_key
  on public.habits(user_id, seed_key)
  where seed_key is not null;

-- 5. Keep weekly_target nullable/flexible only within 0..7 for monthly/biweekly items
alter table public.habits
  drop constraint if exists habits_weekly_target_check;

alter table public.habits
  add constraint habits_weekly_target_check
  check (weekly_target >= 0 and weekly_target <= 7);

-- 6. Ensure helpful lookup index on categories slug
create index if not exists idx_categories_slug
  on public.categories(slug)
  where slug is not null;
