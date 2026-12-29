#!/usr/bin/env node
/**
 * LifePlan (Código Primordial) — Seed Idempotente do Planejamento Pessoal 2027
 *
 * IMPORTANTE:
 * - Executar APENAS em ambiente seguro de servidor / CLI.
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
const SKIP_IF_UNCONFIGURED = process.argv.includes("--if-configured");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !OWNER_EMAIL) {
  if (SKIP_IF_UNCONFIGURED) {
    console.log(
      "[seed:2027] Variáveis administrativas não configuradas neste ambiente. Pulando seed durante o build."
    );
    process.exit(0);
  }
  console.error("Erro: variáveis de ambiente obrigatórias ausentes.");
  if (!SUPABASE_URL) console.error("  - NEXT_PUBLIC_SUPABASE_URL não definida.");
  if (!SERVICE_ROLE_KEY) console.error("  - SUPABASE_SERVICE_ROLE_KEY não definida (obrigatória apenas no servidor).");
  if (!OWNER_EMAIL) console.error("  - LIFEPLAN_OWNER_EMAIL não definida.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const PLANNING_2027 = {
  year: 2027,
  title: "Meu Plano de Vida 2027",
  description:
    "Um ano de construção, crescimento espiritual, desenvolvimento pessoal, saúde, evolução profissional e estabilidade financeira.",
  start_date: "2027-01-01",
  end_date: "2027-12-31",
};

const REQUIRED_CATEGORIES = [
  { name: "Espiritualidade", slug: "espiritualidade", icon: "sparkles", color: "#8b5cf6" },
  { name: "Saúde", slug: "saude", icon: "heart-pulse", color: "#10b981" },
  { name: "Família e relacionamentos", slug: "familia", icon: "users", color: "#f43f5e" },
  { name: "Educação", slug: "educacao", icon: "graduation-cap", color: "#3b82f6" },
  { name: "Carreira", slug: "carreira", icon: "briefcase", color: "#0ea5e9" },
  { name: "Finanças", slug: "financas", icon: "wallet", color: "#eab308" },
  { name: "Material", slug: "material", icon: "home", color: "#f97316" },
];

const BOOK_STEPS = [
  {
    key: "o-desafio-de-amar",
    title: "O Desafio de Amar",
    period: "Período sugerido: janeiro e fevereiro. Prioridade máxima.",
  },
  {
    key: "ate-que-nada-mais-importe",
    title: "Até que Nada Mais Importe",
    period: "Período sugerido: março e abril.",
  },
  {
    key: "a-cultura-do-jejum",
    title: "A Cultura do Jejum",
    period: "Período sugerido: maio e junho.",
  },
  {
    key: "pai-rico-pai-pobre",
    title: "Pai Rico, Pai Pobre",
    period: "Período sugerido: julho e agosto.",
  },
];

const GOALS_2027 = [
  {
    seed_key: "2027:meta-01-devocional",
    categorySlug: "espiritualidade",
    title: "Desenvolver uma rotina de devocional diário",
    description:
      "Desenvolver uma vida espiritual consistente por meio da oração, leitura bíblica, reflexão e aplicação prática da Palavra.",
    priority: "high",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m01-s01", title: "Definir horário diário" },
      { seed_key: "m01-s02", title: "Estabelecer plano de leitura bíblica" },
      { seed_key: "m01-s03", title: "Criar rotina de oração" },
      { seed_key: "m01-s04", title: "Registrar aprendizados e reflexões" },
      { seed_key: "m01-s05", title: "Manter consistência ao longo do ano" },
    ],
  },
  {
    seed_key: "2027:meta-02-violao",
    categorySlug: "espiritualidade",
    title: "Desenvolver minhas habilidades no violão",
    description:
      "Evoluir tecnicamente no violão, aprofundando conhecimentos musicais e ampliando o repertório para o ministério de louvor.",
    priority: "medium",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m02-s01", title: "Organizar plano de estudos" },
      { seed_key: "m02-s02", title: "Praticar técnica e exercícios" },
      { seed_key: "m02-s03", title: "Estudar teoria musical" },
      { seed_key: "m02-s04", title: "Desenvolver repertório congregacional" },
      { seed_key: "m02-s05", title: "Avaliar evolução periodicamente" },
    ],
  },
  {
    seed_key: "2027:meta-03-alimentacao",
    categorySlug: "saude",
    title: "Melhorar minha alimentação",
    description:
      "Desenvolver uma alimentação mais equilibrada, priorizando proteínas, alimentos naturais e refeições planejadas.",
    priority: "high",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m03-s01", title: "Organizar cardápio semanal" },
      { seed_key: "m03-s02", title: "Planejar compras de supermercado" },
      { seed_key: "m03-s03", title: "Melhorar a qualidade das refeições" },
      { seed_key: "m03-s04", title: "Acompanhar consistência mensal" },
    ],
  },
  {
    seed_key: "2027:meta-04-terapia",
    categorySlug: "saude",
    title: "Manter acompanhamento terapêutico",
    description:
      "Manter acompanhamento psicológico quinzenal e cuidar da saúde emocional.",
    priority: "high",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m04-s01", title: "Manter frequência quinzenal" },
      { seed_key: "m04-s02", title: "Registrar aprendizados quando pertinente" },
      { seed_key: "m04-s03", title: "Avaliar evolução periodicamente" },
    ],
  },
  {
    seed_key: "2027:meta-05-exercicios",
    categorySlug: "saude",
    title: "Desenvolver rotina de exercícios físicos",
    description:
      "Construir uma rotina sustentável de exercícios, priorizando musculação e condicionamento físico.",
    priority: "high",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m05-s01", title: "Estabelecer rotina de treinos" },
      { seed_key: "m05-s02", title: "Manter frequência semanal" },
      { seed_key: "m05-s03", title: "Acompanhar evolução" },
      { seed_key: "m05-s04", title: "Avaliar resultados trimestralmente" },
    ],
  },
  {
    seed_key: "2027:meta-06-casamento",
    categorySlug: "familia",
    title: "Fortalecer meu casamento",
    description:
      "Desenvolver atitudes intencionais de amor, cuidado, presença e fortalecimento do relacionamento conjugal.",
    priority: "critical",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m06-s01", title: "Realizar a leitura de O Desafio de Amar" },
      { seed_key: "m06-s02", title: "Executar os desafios propostos pelo livro" },
      { seed_key: "m06-s03", title: "Desenvolver momentos de qualidade juntos" },
      { seed_key: "m06-s04", title: "Registrar aprendizados e mudanças de comportamento" },
    ],
  },
  {
    seed_key: "2027:meta-07-livros",
    categorySlug: "educacao",
    title: "Concluir a leitura dos livros planejados para 2027",
    description:
      "Concluir a leitura dos quatro livros já adquiridos e ainda não lidos.",
    priority: "high",
    due_date: "2027-12-31",
    milestones: BOOK_STEPS.flatMap((book) => [
      {
        seed_key: `m07-${book.key}-start`,
        title: `${book.title} — Iniciar leitura`,
        description: book.period,
      },
      {
        seed_key: `m07-${book.key}-progress`,
        title: `${book.title} — Acompanhar progresso`,
        description: book.period,
      },
      {
        seed_key: `m07-${book.key}-finish`,
        title: `${book.title} — Finalizar leitura`,
        description: book.period,
      },
      {
        seed_key: `m07-${book.key}-learnings`,
        title: `${book.title} — Registrar principais aprendizados`,
        description: book.period,
      },
    ]),
  },
  {
    seed_key: "2027:meta-08-pos-graduacao",
    categorySlug: "educacao",
    title: "Iniciar minha pós-graduação",
    description:
      "Iniciar uma pós-graduação voltada ao crescimento profissional e aprofundamento em arquitetura de software e tecnologia.",
    priority: "high",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m08-s01", title: "Pesquisar instituições e cursos" },
      { seed_key: "m08-s02", title: "Comparar valores e condições" },
      { seed_key: "m08-s03", title: "Escolher a formação" },
      { seed_key: "m08-s04", title: "Realizar matrícula" },
      { seed_key: "m08-s05", title: "Iniciar as aulas" },
      { seed_key: "m08-s06", title: "Estabelecer rotina de estudos" },
    ],
  },
  {
    seed_key: "2027:meta-09-dev-pleno",
    categorySlug: "carreira",
    title: "Conquistar uma oportunidade como Desenvolvedor Pleno ou promoção profissional",
    description:
      "Evoluir profissionalmente, conquistando uma posição de Desenvolvedor Pleno por meio de uma nova oportunidade ou promoção na empresa atual.",
    priority: "critical",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m09-s01", title: "Atualizar currículo" },
      { seed_key: "m09-s02", title: "Atualizar LinkedIn" },
      { seed_key: "m09-s03", title: "Aprofundar conhecimentos em React e TypeScript" },
      { seed_key: "m09-s04", title: "Aprofundar conhecimentos em Node.js" },
      { seed_key: "m09-s05", title: "Estudar arquitetura de software" },
      { seed_key: "m09-s06", title: "Desenvolver projeto técnico para portfólio" },
      { seed_key: "m09-s07", title: "Preparar-se para entrevistas" },
      { seed_key: "m09-s08", title: "Buscar oportunidades" },
      { seed_key: "m09-s09", title: "Conquistar promoção ou nova posição" },
    ],
  },
  {
    seed_key: "2027:meta-10-reserva-emergencia",
    categorySlug: "financas",
    title: "Construir uma reserva de emergência",
    description:
      "Construir uma reserva financeira para trazer estabilidade e segurança para minha família. Meta financeira final: R$ 10.000,00.",
    priority: "critical",
    due_date: "2027-12-31",
    target_amount: 10000.0,
    current_amount: null,
    milestones: [
      { seed_key: "m10-s01", title: "Marco financeiro: R$ 3.000,00" },
      { seed_key: "m10-s02", title: "Marco financeiro: R$ 5.000,00" },
      { seed_key: "m10-s03", title: "Marco financeiro: R$ 10.000,00" },
    ],
  },
  {
    seed_key: "2027:meta-11-contas-equilibradas",
    categorySlug: "financas",
    title: "Manter as contas equilibradas",
    description:
      "Manter controle do orçamento familiar, evitando gastar mais do que recebo e evitando novas dívidas.",
    priority: "critical",
    due_date: "2027-12-31",
    milestones: [
      { seed_key: "m11-s01", title: "Organizar orçamento mensal" },
      { seed_key: "m11-s02", title: "Mapear receitas e despesas" },
      { seed_key: "m11-s03", title: "Realizar revisão financeira mensal" },
      { seed_key: "m11-s04", title: "Evitar novas dívidas" },
      { seed_key: "m11-s05", title: "Acompanhar evolução financeira" },
    ],
  },
  {
    seed_key: "2027:meta-12-quitar-dividas",
    categorySlug: "financas",
    title: "Quitar minhas dívidas",
    description:
      "Reduzir e quitar as dívidas existentes, priorizando aquelas com maiores juros.",
    priority: "critical",
    due_date: "2027-12-31",
    notes: "Atualize manualmente os saldos devedores. Nenhum valor fictício foi cadastrado.",
    milestones: [
      { seed_key: "m12-s01", title: "Levantar saldos atualizados" },
      { seed_key: "m12-s02", title: "Identificar taxas de juros" },
      { seed_key: "m12-s03", title: "Definir estratégia de quitação" },
      { seed_key: "m12-s04", title: "Realizar pagamentos e amortizações" },
      { seed_key: "m12-s05", title: "Acompanhar saldo devedor" },
      { seed_key: "m12-s06", title: "Concluir quitação" },
    ],
  },
  {
    seed_key: "2027:meta-13-comprar-carro",
    categorySlug: "material",
    title: "Comprar um carro",
    description:
      "Planejar e realizar a aquisição de um carro para a família, sem comprometer a estabilidade financeira.",
    priority: "medium",
    due_date: "2027-12-31",
    notes:
      "Dependência financeira: objetivo condicionado à quitação/redução das dívidas e construção da reserva de emergência. Não avançar com financiamento ou compra enquanto a situação financeira não estiver saudável.",
    milestones: [
      { seed_key: "m13-s01", title: "Avaliar situação financeira" },
      { seed_key: "m13-s02", title: "Reduzir dívidas" },
      { seed_key: "m13-s03", title: "Construir reserva de emergência" },
      { seed_key: "m13-s04", title: "Pesquisar modelos e preços" },
      { seed_key: "m13-s05", title: "Calcular custos de manutenção, seguro, combustível e impostos" },
      { seed_key: "m13-s06", title: "Definir valor de entrada" },
      { seed_key: "m13-s07", title: "Avaliar viabilidade da compra" },
    ],
  },
];

const HABITS_2027 = [
  {
    seed_key: "2027:habito-01-devocional",
    title: "Devocional",
    description: "Oração, leitura bíblica e reflexão diária.",
    categorySlug: "espiritualidade",
    goalSeedKey: "2027:meta-01-devocional",
    frequency: "daily",
    days_of_week: [0, 1, 2, 3, 4, 5, 6],
    weekly_target: 7,
    monthly_target: null,
    target_unit: "vezes",
    active: true,
    notes: null,
  },
  {
    seed_key: "2027:habito-02-violao",
    title: "Estudo de violão",
    description: "Prática técnica, teoria musical e repertório.",
    categorySlug: "espiritualidade",
    goalSeedKey: "2027:meta-02-violao",
    frequency: "weekly",
    days_of_week: [],
    weekly_target: 2,
    monthly_target: null,
    target_unit: "vezes",
    active: true,
    notes: null,
  },
  {
    seed_key: "2027:habito-03-alimentacao",
    title: "Alimentação planejada",
    description: "Seguir o cardápio planejado priorizando proteínas e alimentos naturais.",
    categorySlug: "saude",
    goalSeedKey: "2027:meta-03-alimentacao",
    frequency: "weekly",
    days_of_week: [],
    weekly_target: 6,
    monthly_target: null,
    target_unit: "dias",
    active: true,
    notes: null,
  },
  {
    seed_key: "2027:habito-04-exercicios",
    title: "Exercícios físicos",
    description: "Musculação e condicionamento físico.",
    categorySlug: "saude",
    goalSeedKey: "2027:meta-05-exercicios",
    frequency: "weekly",
    days_of_week: [],
    weekly_target: 3,
    monthly_target: null,
    target_unit: "vezes",
    active: true,
    notes: null,
  },
  {
    seed_key: "2027:habito-05-leitura",
    title: "Leitura",
    description: "Sessões semanais de leitura dos livros planejados para 2027.",
    categorySlug: "educacao",
    goalSeedKey: "2027:meta-07-livros",
    frequency: "weekly",
    days_of_week: [],
    weekly_target: 4,
    monthly_target: null,
    target_unit: "sessões",
    active: true,
    notes: null,
  },
  {
    seed_key: "2027:habito-06-estudo-profissional",
    title: "Estudo profissional",
    description: "Estudos de React, TypeScript, Node.js e arquitetura de software.",
    categorySlug: "carreira",
    goalSeedKey: "2027:meta-09-dev-pleno",
    frequency: "weekly",
    days_of_week: [],
    weekly_target: 5,
    monthly_target: null,
    target_unit: "horas",
    active: true,
    notes: null,
  },
  {
    seed_key: "2027:habito-07-pos-graduacao",
    title: "Estudos da pós-graduação",
    description: "Dedicação semanal às aulas e conteúdos da pós-graduação.",
    categorySlug: "educacao",
    goalSeedKey: "2027:meta-08-pos-graduacao",
    frequency: "weekly",
    days_of_week: [],
    weekly_target: 3,
    monthly_target: null,
    target_unit: "horas",
    active: false,
    notes: "Ativar ou iniciar o acompanhamento quando a pós-graduação começar.",
  },
  {
    seed_key: "2027:habito-08-revisao-financeira",
    title: "Revisão financeira",
    description: "Revisão mensal do orçamento, dívidas e evolução da reserva de emergência.",
    categorySlug: "financas",
    goalSeedKey: "2027:meta-10-reserva-emergencia",
    frequency: "monthly",
    days_of_week: [],
    weekly_target: 0,
    monthly_target: 1,
    target_unit: "revisão",
    active: true,
    notes: "Relacionado às metas: Reserva de emergência, Contas equilibradas e Quitação de dívidas.",
  },
  {
    seed_key: "2027:compromisso-terapia",
    title: "Terapia (acompanhamento quinzenal)",
    description: "Compromisso recorrente quinzenal de cuidado com a saúde emocional.",
    categorySlug: "saude",
    goalSeedKey: "2027:meta-04-terapia",
    frequency: "biweekly",
    days_of_week: [],
    weekly_target: 0,
    monthly_target: 2,
    target_unit: "sessões",
    active: true,
    notes: "Não registrar informações clínicas ou sensíveis neste acompanhamento.",
  },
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
