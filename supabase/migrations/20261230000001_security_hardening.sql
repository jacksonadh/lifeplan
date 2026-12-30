-- ==============================================================================
-- LifePlan (Código Primordial) — Reforço de segurança
-- 1. RLS: impede referências a registros de outros usuários.
-- 2. Limites de tamanho também no banco (a API do Supabase não passa pelo Zod).
-- Pode ser executada mais de uma vez.
-- ==============================================================================

begin;

-- 1. Posse dos registros referenciados ------------------------------------------

alter policy "goals_insert_own" on public.goals
  with check (
    auth.uid() = user_id
    and (goals.planning_year_id is null or exists (
      select 1 from public.planning_years p
      where p.id = goals.planning_year_id and p.user_id = auth.uid()
    ))
    and (goals.category_id is null or exists (
      select 1 from public.categories c
      where c.id = goals.category_id and (c.is_default or c.user_id = auth.uid())
    ))
  );

alter policy "goals_update_own" on public.goals
  with check (
    auth.uid() = user_id
    and (goals.planning_year_id is null or exists (
      select 1 from public.planning_years p
      where p.id = goals.planning_year_id and p.user_id = auth.uid()
    ))
    and (goals.category_id is null or exists (
      select 1 from public.categories c
      where c.id = goals.category_id and (c.is_default or c.user_id = auth.uid())
    ))
  );

alter policy "goal_milestones_update_own" on public.goal_milestones
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.goals g
      where g.id = goal_milestones.goal_id and g.user_id = auth.uid()
    )
  );

alter policy "habits_insert_own" on public.habits
  with check (
    auth.uid() = user_id
    and (habits.goal_id is null or exists (
      select 1 from public.goals g
      where g.id = habits.goal_id and g.user_id = auth.uid()
    ))
    and (habits.category_id is null or exists (
      select 1 from public.categories c
      where c.id = habits.category_id and (c.is_default or c.user_id = auth.uid())
    ))
  );

alter policy "habits_update_own" on public.habits
  with check (
    auth.uid() = user_id
    and (habits.goal_id is null or exists (
      select 1 from public.goals g
      where g.id = habits.goal_id and g.user_id = auth.uid()
    ))
    and (habits.category_id is null or exists (
      select 1 from public.categories c
      where c.id = habits.category_id and (c.is_default or c.user_id = auth.uid())
    ))
  );

alter policy "habit_logs_update_own" on public.habit_logs
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_logs.habit_id and h.user_id = auth.uid()
    )
  );

alter policy "journal_entries_insert_own" on public.journal_entries
  with check (
    auth.uid() = user_id
    and (journal_entries.goal_id is null or exists (
      select 1 from public.goals g
      where g.id = journal_entries.goal_id and g.user_id = auth.uid()
    ))
  );

alter policy "journal_entries_update_own" on public.journal_entries
  with check (
    auth.uid() = user_id
    and (journal_entries.goal_id is null or exists (
      select 1 from public.goals g
      where g.id = journal_entries.goal_id and g.user_id = auth.uid()
    ))
  );

-- 2. Limites de tamanho -----------------------------------------------------------
-- NOT VALID: vale para novas gravações sem falhar por causa de linhas antigas.

alter table public.profiles drop constraint if exists profiles_length_check;
alter table public.profiles add constraint profiles_length_check check (
  char_length(name) <= 255 and char_length(email) <= 320 and char_length(avatar_url) <= 2048
) not valid;

alter table public.planning_years drop constraint if exists planning_years_length_check;
alter table public.planning_years add constraint planning_years_length_check check (
  char_length(title) <= 120 and char_length(description) <= 1000
) not valid;

alter table public.categories drop constraint if exists categories_length_check;
alter table public.categories add constraint categories_length_check check (
  char_length(name) <= 100 and char_length(slug) <= 100
  and char_length(icon) <= 50 and char_length(color) <= 32
) not valid;

alter table public.goals drop constraint if exists goals_length_check;
alter table public.goals add constraint goals_length_check check (
  char_length(title) <= 120 and char_length(description) <= 1000
  and char_length(notes) <= 2000 and char_length(seed_key) <= 100
) not valid;

alter table public.goal_milestones drop constraint if exists goal_milestones_length_check;
alter table public.goal_milestones add constraint goal_milestones_length_check check (
  char_length(title) <= 140 and char_length(description) <= 500 and char_length(seed_key) <= 100
) not valid;

alter table public.habits drop constraint if exists habits_length_check;
alter table public.habits add constraint habits_length_check check (
  char_length(title) <= 120 and char_length(description) <= 500
  and char_length(notes) <= 2000 and char_length(target_unit) <= 50
  and char_length(seed_key) <= 100
  and cardinality(days_of_week) <= 7 and days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]
) not valid;

alter table public.habit_logs drop constraint if exists habit_logs_length_check;
alter table public.habit_logs add constraint habit_logs_length_check check (
  char_length(notes) <= 2000
) not valid;

alter table public.journal_entries drop constraint if exists journal_entries_length_check;
alter table public.journal_entries add constraint journal_entries_length_check check (
  char_length(title) <= 140 and char_length(content) <= 10000
) not valid;

-- 3. Função de trigger com search_path fixo -----------------------------------------

alter function public.handle_updated_at() set search_path = '';

commit;
