# LifePlan — Planejamento Pessoal

Aplicativo web mobile-first de planejamento pessoal, definição de metas e acompanhamento de hábitos do ecossistema **[Código Primordial](https://www.codigoprimordial.com/)**.

- **Domínio de produção:** `https://lifeplan.codigoprimordial.com`
- **Repositório:** independente do site principal do Código Primordial

---

## Stack Tecnológica

- **Framework:** Next.js (App Router) + React 19 + TypeScript
- **Estilização:** Tailwind CSS + componentes acessíveis inspirados no shadcn/ui (Radix UI + Lucide Icons)
- **Gráficos:** Recharts
- **Validação:** Zod
- **Backend / Banco de Dados:** Supabase (PostgreSQL + Row Level Security)
- **Autenticação:** Supabase Auth com Google OAuth
- **PWA:** Web App Manifest (`src/app/manifest.ts`), Service Worker (`public/sw.js`), ícones e página `/offline`
- **Testes:** Vitest

---

## Funcionalidades

1. **Autenticação & Segurança**
   - Login e logout com Google OAuth via Supabase Auth.
   - Gerenciamento e renovação automática de sessão via middleware Next.js.
   - Proteção de todas as rotas privadas (redireciona para `/login`).
   - Isolamento estrito de dados por usuário com Row Level Security (RLS) em todas as tabelas pessoais.
   - Nenhuma chave `service_role` utilizada no frontend.

2. **Dashboard (`/`)**
   - Saudação personalizada e ano de planejamento ativo.
   - Contadores reais: metas cadastradas, concluídas, em andamento, progresso geral e consistência mensal.
   - Lista **Foco de hoje** com registro de hábito em um toque.
   - Lista de próximos prazos com indicação de metas atrasadas.
   - Gráfico de evolução mensal com dados reais do usuário.

3. **Gestão de Metas (`/goals`)**
   - Criar, editar, arquivar/restaurar e excluir metas.
   - Categorias padrão (Espiritualidade, Saúde, Família e relacionamentos, Educação, Carreira, Finanças, Pessoal, Material, Outros).
   - Prioridades, status, datas de início/prazo e observações.
   - Etapas (marcos) menores com cálculo automático ou manual de progresso.

4. **Gestão de Hábitos (`/habits`)**
   - Criar, editar e excluir hábitos (diário, dias específicos ou meta semanal flexível).
   - Vínculo opcional com uma meta (mantendo acompanhamento independente).
   - Registro rápido de conclusão diária e grade de histórico dos últimos 7 dias.
   - Cálculo real de sequência atual (streak) e consistência mensal.

5. **Planejamento (`/planning`)**
   - Visualização de metas por **Ano** (timeline trimestral), **Trimestre** e **Mês**.
   - Criação e alternância entre anos de planejamento.

6. **Diário e Reflexões (`/journal`)**
   - Espaço privado para reflexões, conquistas, dificuldades e aprendizados.
   - Associação opcional a uma meta, com data e horário de registro.

7. **Relatórios (`/reports`)**
   - Taxa de consistência mensal, conclusões por mês, metas concluídas/atrasadas, maior sequência de hábitos e progresso médio por categoria.

8. **Onboarding (`/onboarding`) e Perfil (`/profile`)**
   - Configuração inicial após o primeiro login (nome, ano, primeira meta/hábito).
   - Opção explícita (consentida) para carregar metas e hábitos de exemplo.
   - Edição de perfil, instruções de instalação PWA (Android e desktop) e logout.

---

## Estrutura de Pastas

```text
lifeplan/
├── docs/
│   ├── CODIGOPRIMORDIAL_INTEGRATION.md
│   └── SUPABASE_SETUP.md
├── public/
│   ├── icons/
│   │   ├── icon-192.svg
│   │   └── icon-512.svg
│   └── sw.js
├── supabase/
│   └── migrations/
│       ├── 20261229000001_initial_schema.sql
│       ├── 20261229000002_planning_2027_schema.sql
│       └── 20261230000001_security_hardening.sql
└── src/
    ├── app/
    │   ├── (app)/          # Rotas protegidas (dashboard, goals, habits, planning, journal, reports, profile)
    │   ├── auth/callback/  # Callback OAuth do Supabase
    │   ├── login/          # Página de login com Google
    │   ├── offline/        # Fallback offline PWA
    │   ├── onboarding/     # Configuração inicial pós-primeiro login
    │   ├── layout.tsx
    │   ├── globals.css
    │   └── manifest.ts
    ├── components/         # UI primitives, layout e componentes por módulo
    ├── lib/
    │   ├── actions/        # Server Actions validadas com Zod
    │   ├── data/           # Queries SSR tipadas
    │   ├── domain/         # Regras de negócio puras + testes unitários
    │   ├── supabase/       # Client, server, middleware e config
    │   └── validation/     # Schemas Zod
    ├── types/
    └── middleware.ts
```

---

## Como Executar Localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Copie `.env.example` para `.env.local` e preencha com as credenciais do seu projeto Supabase:
   ```bash
   cp .env.example .env.local
   ```

3. **Execute a migration no Supabase:**
   Siga as instruções em [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

---

## Scripts Disponíveis

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — executa o build de produção
- `npm run lint` — verificação ESLint
- `npm run typecheck` — verificação TypeScript (`tsc --noEmit`)
- `npm test` — executa os testes unitários (Vitest)
- `npm run seed:2027` — carrega um plano pessoal no banco; execute **somente na sua máquina**. Copie `scripts/owner-plan.example.json` para `scripts/owner-plan.local.json` (ignorado pelo Git). Nunca configure `SUPABASE_SERVICE_ROLE_KEY` na Vercel.

---

## PWA e Modo Offline

O LifePlan é instalável em Android e desktop. O Service Worker faz cache dos recursos estáticos e exibe a página `/offline` quando não há conexão.

> **Importante:** nesta versão (MVP), novas alterações **não** são sincronizadas offline. Quando o usuário fica sem conexão, um aviso é exibido claramente no topo da tela e os dados já sincronizados no servidor permanecem preservados.

---
[Jackson Almeida - Linkedin](https://www.linkedin.com/in/jacksonadh)

## Integração com Código Primordial e Publicação

- **Subdomínio e deploy (Vercel):** configure o registro DNS `CNAME` `lifeplan` apontando para o destino fornecido pela Vercel, adicione as variáveis `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `NEXT_PUBLIC_APP_URL=https://lifeplan.codigoprimordial.com`, e libere `https://lifeplan.codigoprimordial.com/auth/callback` nas Redirect URLs do Supabase Auth.
- **Card na home do Código Primordial:** consulte o snippet pronto em [docs/CODIGOPRIMORDIAL_INTEGRATION.md](docs/CODIGOPRIMORDIAL_INTEGRATION.md).

---

## Contribuindo

Contribuições são bem-vindas! Veja o [CONTRIBUTING.md](CONTRIBUTING.md). Para relatar uma falha de segurança, siga o [SECURITY.md](SECURITY.md).

## Licença

Distribuído sob a [licença MIT](LICENSE).
