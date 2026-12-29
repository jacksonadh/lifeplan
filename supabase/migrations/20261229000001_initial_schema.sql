-- ==============================================================================
-- LifePlan (Código Primordial) — Initial Database Schema & RLS Policies
-- PostgreSQL / Supabase
-- ==============================================================================

create extension if not exists "pgcrypto";

-- Helper function to keep updated_at in sync
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ==============================================================================
-- 1. PROFILES
-- ==============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  avatar_url text,
  onboarding_completed boolean not null default false,
  default_planning_year integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Trigger to auto-create profile on Supabase Auth signup (Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.email,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ==============================================================================
-- 2. PLANNING YEARS
-- ==============================================================================
create table if not exists public.planning_years (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  year integer not null check (year >= 2020 and year <= 2100),
  title text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, year)
);

create index if not exists idx_planning_years_user_id on public.planning_years(user_id);

alter table public.planning_years enable row level security;

create policy "planning_years_select_own" on public.planning_years
  for select using (auth.uid() = user_id);

create policy "planning_years_insert_own" on public.planning_years
  for insert with check (auth.uid() = user_id);

create policy "planning_years_update_own" on public.planning_years
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "planning_years_delete_own" on public.planning_years
  for delete using (auth.uid() = user_id);

-- ==============================================================================
-- 3. CATEGORIES (global defaults + user custom categories)
-- ==============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  slug text,
  icon text not null default 'tag',
  color text not null default '#10b981',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_categories_default_slug
  on public.categories(slug) where user_id is null and slug is not null;

create index if not exists idx_categories_user_id on public.categories(user_id);

alter table public.categories enable row level security;

create policy "categories_select_default_or_own" on public.categories
  for select using (is_default = true or auth.uid() = user_id);

create policy "categories_insert_own" on public.categories
  for insert with check (auth.uid() = user_id and is_default = false);

create policy "categories_update_own" on public.categories
  for update using (auth.uid() = user_id and is_default = false)
  with check (auth.uid() = user_id and is_default = false);

create policy "categories_delete_own" on public.categories
  for delete using (auth.uid() = user_id and is_default = false);

-- Seed default categories
insert into public.categories (user_id, name, slug, icon, color, is_default)
values
  (null, 'Espiritualidade', 'espiritualidade', 'sparkles', '#8b5cf6', true),
  (null, 'Saúde', 'saude', 'heart-pulse', '#10b981', true),
  (null, 'Família e relacionamentos', 'familia', 'users', '#f43f5e', true),
  (null, 'Educação', 'educacao', 'graduation-cap', '#3b82f6', true),
  (null, 'Carreira', 'carreira', 'briefcase', '#0ea5e9', true),
  (null, 'Finanças', 'financas', 'wallet', '#eab308', true),
  (null, 'Pessoal', 'pessoal', 'compass', '#14b8a6', true),
  (null, 'Material', 'material', 'home', '#f97316', true),
  (null, 'Outros', 'outros', 'tag', '#64748b', true)
on conflict (slug) where user_id is null and slug is not null do nothing;

-- ==============================================================================
-- 4. GOALS
-- ==============================================================================
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  planning_year_id uuid references public.planning_years(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  description text,
  notes text,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed', 'paused', 'cancelled')),
  start_date date,
  due_date date,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  use_milestone_progress boolean not null default true,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_goals_user_id on public.goals(user_id);
create index if not exists idx_goals_planning_year_id on public.goals(planning_year_id);
create index if not exists idx_goals_status on public.goals(user_id, status);
create index if not exists idx_goals_due_date on public.goals(user_id, due_date);

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.handle_updated_at();

alter table public.goals enable row level security;

create policy "goals_select_own" on public.goals
  for select using (auth.uid() = user_id);

create policy "goals_insert_own" on public.goals
  for insert with check (auth.uid() = user_id);

create policy "goals_update_own" on public.goals
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "goals_delete_own" on public.goals
  for delete using (auth.uid() = user_id);

-- ==============================================================================
-- 5. GOAL MILESTONES
-- ==============================================================================
create table if not exists public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  due_date date,
  completed boolean not null default false,
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_goal_milestones_goal_id on public.goal_milestones(goal_id);
create index if not exists idx_goal_milestones_user_id on public.goal_milestones(user_id);

alter table public.goal_milestones enable row level security;

create policy "goal_milestones_select_own" on public.goal_milestones
  for select using (auth.uid() = user_id);

create policy "goal_milestones_insert_own" on public.goal_milestones
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid()
    )
  );

create policy "goal_milestones_update_own" on public.goal_milestones
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "goal_milestones_delete_own" on public.goal_milestones
  for delete using (auth.uid() = user_id);

-- ==============================================================================
-- 6. HABITS
-- ==============================================================================
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  description text,
  frequency text not null default 'daily'
    check (frequency in ('daily', 'weekly', 'custom')),
  days_of_week integer[] not null default array[0, 1, 2, 3, 4, 5, 6],
  weekly_target integer not null default 7 check (weekly_target >= 1 and weekly_target <= 7),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_habits_user_id on public.habits(user_id);
create index if not exists idx_habits_active on public.habits(user_id, active);

drop trigger if exists trg_habits_updated_at on public.habits;
create trigger trg_habits_updated_at
  before update on public.habits
  for each row execute function public.handle_updated_at();

alter table public.habits enable row level security;

create policy "habits_select_own" on public.habits
  for select using (auth.uid() = user_id);

create policy "habits_insert_own" on public.habits
  for insert with check (auth.uid() = user_id);

create policy "habits_update_own" on public.habits
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "habits_delete_own" on public.habits
  for delete using (auth.uid() = user_id);

-- ==============================================================================
-- 7. HABIT LOGS
-- ==============================================================================
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null,
  completed boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

create index if not exists idx_habit_logs_user_date on public.habit_logs(user_id, log_date desc);
create index if not exists idx_habit_logs_habit_id on public.habit_logs(habit_id);

alter table public.habit_logs enable row level security;

create policy "habit_logs_select_own" on public.habit_logs
  for select using (auth.uid() = user_id);

create policy "habit_logs_insert_own" on public.habit_logs
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid()
    )
  );

create policy "habit_logs_update_own" on public.habit_logs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "habit_logs_delete_own" on public.habit_logs
  for delete using (auth.uid() = user_id);

-- ==============================================================================
-- 8. JOURNAL ENTRIES
-- ==============================================================================
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete set null,
  title text not null,
  content text not null,
  entry_type text not null default 'reflection'
    check (entry_type in ('reflection', 'achievement', 'challenge', 'learning')),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journal_entries_user_id on public.journal_entries(user_id, recorded_at desc);
create index if not exists idx_journal_entries_goal_id on public.journal_entries(goal_id);

drop trigger if exists trg_journal_entries_updated_at on public.journal_entries;
create trigger trg_journal_entries_updated_at
  before update on public.journal_entries
  for each row execute function public.handle_updated_at();

alter table public.journal_entries enable row level security;

create policy "journal_entries_select_own" on public.journal_entries
  for select using (auth.uid() = user_id);

create policy "journal_entries_insert_own" on public.journal_entries
  for insert with check (auth.uid() = user_id);

create policy "journal_entries_update_own" on public.journal_entries
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "journal_entries_delete_own" on public.journal_entries
  for delete using (auth.uid() = user_id);
