#!/usr/bin/env node
/**
 * LifePlan (Código Primordial) — Seed Idempotente do Planejamento Pessoal 2027
 *
 * IMPORTANTE:
 * - Executar APENAS na sua máquina (npm run seed:2027), nunca no build ou na Vercel.
 * - O conteúdo do plano é lido de scripts/owner-plan.local.json (ignorado pelo Git).
 * - NUNCA importar este arquivo no frontend.
 * - Variáveis obrigatórias (via ambiente ou .env / .env.local):
 *     NEXT_PUBLIC_SUPABASE_URL
 *     SUPABASE_SERVICE_ROLE_KEY
 *     LIFEPLAN_OWNER_EMAIL
 *
 * Comportamento idempotente e não destrutivo:
 * - Localiza o UUID real em auth.users pelo LIFEPLAN_OWNER_EMAIL.
 * - Se não encontrar o usuário, interrompe com erro explicativo.
 * - Reutiliza as categorias padrão existentes (sem duplicar).
 * - Usa chaves estáveis (seed_key) para planejamento, metas, etapas e hábitos.
 * - Em reexecuções, NÃO sobrescreve progresso, status, valores financeiros,
 *   observações, etapas concluídas ou registros diários do usuário.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

// Carrega .env e .env.local sem sobrescrever variáveis já definidas no ambiente
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env"));
loadEnvFile(path.resolve(process.cwd(), ".env.local"));

function maskEmail(email) {
  const [user, domain] = String(email).split("@");
  if (!domain) return "***";
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}${"*".repeat(Math.max(3, user.length - visible.length))}@${domain}`;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const OWNER_EMAIL = process.env.LIFEPLAN_OWNER_EMAIL?.trim().toLowerCase();

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !OWNER_EMAIL) {
  console.error("Erro: variáveis de ambiente obrigatórias ausentes.");
  if (!SUPABASE_URL) console.error("  - NEXT_PUBLIC_SUPABASE_URL não definida.");
  if (!SERVICE_ROLE_KEY) console.error("  - SUPABASE_SERVICE_ROLE_KEY não definida (obrigatória apenas no servidor).");
  if (!OWNER_EMAIL) console.error("  - LIFEPLAN_OWNER_EMAIL não definida.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// O conteúdo pessoal do plano fica fora do Git (veja owner-plan.example.json).
const PLAN_FILE = path.resolve(
  process.cwd(),
  process.env.LIFEPLAN_PLAN_FILE || "scripts/owner-plan.local.json"
);

function loadPlan(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`Erro: arquivo do plano não encontrado: ${filePath}`);
    console.error("Copie scripts/owner-plan.example.json para scripts/owner-plan.local.json e preencha.");
    process.exit(1);
  }
  const plan = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (!plan.planning || !Array.isArray(plan.goals) || !Array.isArray(plan.habits)) {
    console.error("Erro: o arquivo do plano deve conter planning, goals e habits.");
    process.exit(1);
  }
  return plan;
}

const {
  planning: PLANNING_2027,
  goals: GOALS_2027,
  habits: HABITS_2027,
} = loadPlan(PLAN_FILE);

const REQUIRED_CATEGORIES = [
  { name: "Espiritualidade", slug: "espiritualidade", icon: "sparkles", color: "#8b5cf6" },
  { name: "Saúde", slug: "saude", icon: "heart-pulse", color: "#10b981" },
  { name: "Família e relacionamentos", slug: "familia", icon: "users", color: "#f43f5e" },
  { name: "Educação", slug: "educacao", icon: "graduation-cap", color: "#3b82f6" },
  { name: "Carreira", slug: "carreira", icon: "briefcase", color: "#0ea5e9" },
  { name: "Finanças", slug: "financas", icon: "wallet", color: "#eab308" },
  { name: "Material", slug: "material", icon: "home", color: "#f97316" },
];

async function findOwnerUser(email) {
  let page = 1;
  const perPage = 200;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw new Error(`Falha ao consultar usuários no Supabase Auth: ${error.message}`);
    }
    const found = data.users.find(
      (u) => (u.email || "").trim().toLowerCase() === email
    );
    if (found) return found;
    if (!data.users || data.users.length < perPage) return null;
    page += 1;
  }
}

async function main() {
  console.log("=== LifePlan — Seed Planejamento 2027 ===");
  console.log(`Buscando conta do proprietário: ${maskEmail(OWNER_EMAIL)}`);

  const owner = await findOwnerUser(OWNER_EMAIL);
  if (!owner) {
    console.error(
      `Usuário não encontrado para o e-mail ${maskEmail(OWNER_EMAIL)}. Faça login primeiro com Google no LifePlan e tente novamente.`
    );
    process.exit(1);
  }

  const userId = owner.id;
  console.log(`Proprietário localizado (${maskEmail(owner.email)}).`);

  // 1. Garante que o profile existe (sem sobrescrever nome ou preferências existentes)
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (!existingProfile) {
    const { error } = await supabase.from("profiles").insert({
      id: userId,
      name:
        owner.user_metadata?.full_name ||
        owner.user_metadata?.name ||
        null,
      email: owner.email ?? null,
      avatar_url: owner.user_metadata?.avatar_url || null,
      onboarding_completed: true,
      default_planning_year: 2027,
    });
    if (error) throw new Error(`Erro ao criar perfil: ${error.message}`);
  }

  // 2. Planejamento anual 2027 (idempotente, sem sobrescrever alterações)
  let planningYearCreated = false;
  let { data: planningYear } = await supabase
    .from("planning_years")
    .select("id, year, title")
    .eq("user_id", userId)
    .eq("year", PLANNING_2027.year)
    .maybeSingle();

  if (!planningYear) {
    const { data: insertedYear, error } = await supabase
      .from("planning_years")
      .insert({
        user_id: userId,
        year: PLANNING_2027.year,
        title: PLANNING_2027.title,
        description: PLANNING_2027.description,
        start_date: PLANNING_2027.start_date,
        end_date: PLANNING_2027.end_date,
        is_active: true,
      })
      .select("id, year, title")
      .single();
    if (error) throw new Error(`Erro ao criar planejamento 2027: ${error.message}`);
    planningYear = insertedYear;
    planningYearCreated = true;
  }

  // 3. Reutiliza categorias padrão existentes (cria apenas se alguma não existir)
  const { data: existingCategories, error: catErr } = await supabase
    .from("categories")
    .select("id, slug, name, is_default, user_id")
    .or(`is_default.eq.true,user_id.eq.${userId}`);
  if (catErr) throw new Error(`Erro ao carregar categorias: ${catErr.message}`);

  const categoryBySlug = new Map();
  for (const cat of existingCategories ?? []) {
    if (cat.slug) categoryBySlug.set(cat.slug, cat.id);
  }

  let categoriesCreated = 0;
  for (const cat of REQUIRED_CATEGORIES) {
    if (categoryBySlug.has(cat.slug)) continue;
    const { data: createdCat, error } = await supabase
      .from("categories")
      .insert({
        user_id: userId,
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        color: cat.color,
        is_default: false,
      })
      .select("id, slug")
      .single();
    if (error) throw new Error(`Erro ao criar categoria ${cat.name}: ${error.message}`);
    categoryBySlug.set(createdCat.slug, createdCat.id);
    categoriesCreated += 1;
  }

  // 4. Metas e etapas (idempotentes via seed_key, sem sobrescrever progresso/status/valores)
  const goalIdBySeedKey = new Map();
  let goalsCreated = 0;
  let milestonesCreated = 0;

  for (const goalDef of GOALS_2027) {
    let { data: existingGoal } = await supabase
      .from("goals")
      .select("id, seed_key")
      .eq("user_id", userId)
      .eq("seed_key", goalDef.seed_key)
      .maybeSingle();

    if (!existingGoal) {
      const { data: insertedGoal, error } = await supabase
        .from("goals")
        .insert({
          user_id: userId,
          planning_year_id: planningYear.id,
          category_id: categoryBySlug.get(goalDef.categorySlug) ?? null,
          seed_key: goalDef.seed_key,
          title: goalDef.title,
          description: goalDef.description,
          notes: goalDef.notes ?? null,
          priority: goalDef.priority,
          status: "not_started",
          start_date: PLANNING_2027.start_date,
          due_date: goalDef.due_date,
          progress: 0,
          use_milestone_progress: true,
          target_amount: goalDef.target_amount ?? null,
          current_amount: goalDef.current_amount ?? null,
          archived: false,
        })
        .select("id, seed_key")
        .single();
      if (error) throw new Error(`Erro ao criar meta "${goalDef.title}": ${error.message}`);
      existingGoal = insertedGoal;
      goalsCreated += 1;
    }

    goalIdBySeedKey.set(goalDef.seed_key, existingGoal.id);

    // Etapas da meta
    const { data: existingMilestones } = await supabase
      .from("goal_milestones")
      .select("seed_key")
      .eq("goal_id", existingGoal.id)
      .eq("user_id", userId);

    const existingStepKeys = new Set(
      (existingMilestones ?? []).map((m) => m.seed_key).filter(Boolean)
    );

    const stepsToInsert = goalDef.milestones
      .map((ms, idx) => ({
        goal_id: existingGoal.id,
        user_id: userId,
        seed_key: ms.seed_key,
        title: ms.title,
        description: ms.description ?? null,
        completed: false,
        completed_at: null,
        sort_order: idx,
      }))
      .filter((ms) => !existingStepKeys.has(ms.seed_key));

    if (stepsToInsert.length > 0) {
      const { error } = await supabase.from("goal_milestones").insert(stepsToInsert);
      if (error) throw new Error(`Erro ao criar etapas da meta "${goalDef.title}": ${error.message}`);
      milestonesCreated += stepsToInsert.length;
    }
  }

  // 5. Hábitos e compromisso quinzenal (idempotentes via seed_key, sem histórico fictício)
  let habitsCreated = 0;
  for (const habitDef of HABITS_2027) {
    const { data: existingHabit } = await supabase
      .from("habits")
      .select("id")
      .eq("user_id", userId)
      .eq("seed_key", habitDef.seed_key)
      .maybeSingle();

    if (existingHabit) continue;

    const { error } = await supabase.from("habits").insert({
      user_id: userId,
      category_id: categoryBySlug.get(habitDef.categorySlug) ?? null,
      goal_id: habitDef.goalSeedKey ? (goalIdBySeedKey.get(habitDef.goalSeedKey) ?? null) : null,
      seed_key: habitDef.seed_key,
      title: habitDef.title,
      description: habitDef.description,
      frequency: habitDef.frequency,
      days_of_week: habitDef.days_of_week,
      weekly_target: habitDef.weekly_target,
      monthly_target: habitDef.monthly_target,
      target_unit: habitDef.target_unit,
      notes: habitDef.notes,
      active: habitDef.active,
    });
    if (error) throw new Error(`Erro ao criar hábito "${habitDef.title}": ${error.message}`);
    habitsCreated += 1;
  }

  // 6. Validação final dos registros persistidos
  const [goalsCountRes, milestonesCountRes, habitsCountRes] = await Promise.all([
    supabase
      .from("goals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("planning_year_id", planningYear.id),
    supabase
      .from("goal_milestones")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("goal_id", Array.from(goalIdBySeedKey.values())),
    supabase
      .from("habits")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .like("seed_key", "2027:%"),
  ]);

  console.log("\n=== Relatório de Execução ===");
  console.log(`Usuário: ${maskEmail(owner.email)}`);
  console.log(`Planejamento 2027: ${planningYearCreated ? "Criado agora" : "Já existia (preservado)"}`);
  console.log(`Categorias utilizadas: ${REQUIRED_CATEGORIES.length} (${categoriesCreated} novas criadas)`);
  console.log(`Metas 2027: ${goalsCountRes.count ?? 0} total (${goalsCreated} novas criadas)`);
  console.log(`Etapas 2027: ${milestonesCountRes.count ?? 0} total (${milestonesCreated} novas criadas)`);
  console.log(`Hábitos/compromissos 2027: ${habitsCountRes.count ?? 0} total (${habitsCreated} novos criados)`);
  console.log("Histórico fictício criado: 0 registros (habit_logs preservados).");
  console.log("Status: CONCLUÍDO COM SUCESSO.");
}

main().catch((err) => {
  console.error("\nErro fatal durante o seed 2027:", err instanceof Error ? err.message : err);
  process.exit(1);
});
