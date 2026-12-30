# Configuração do Supabase e Google OAuth

Este guia descreve como preparar o banco de dados, as políticas de segurança (RLS) e o login com Google para o **LifePlan**.

## 1. Criar o projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Guarde a senha do banco em local seguro.
3. No painel do projeto, vá em **Project Settings > API** e copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> **Atenção:** nunca use a chave `service_role` no frontend ou em variáveis `NEXT_PUBLIC_*`.

## 2. Executar as migrations

1. No painel do Supabase, abra **SQL Editor**.
2. Execute, nesta ordem, o conteúdo de cada arquivo de `supabase/migrations/`:
   - `20261229000001_initial_schema.sql`
   - `20261229000002_planning_2027_schema.sql`
   - `20261230000001_security_hardening.sql`

Os scripts criarão:
- Tabelas: `profiles`, `planning_years`, `categories`, `goals`, `goal_milestones`, `habits`, `habit_logs`, `journal_entries`.
- Trigger `on_auth_user_created` para criar automaticamente o perfil no primeiro login.
- Triggers `updated_at` para manter timestamps atualizados.
- Índices e restrições de integridade.
- Seed das 9 categorias padrão.
- Políticas **Row Level Security (RLS)** garantindo isolamento total entre usuários.

## 3. Configurar Google OAuth

### No Google Cloud Console
1. Crie um projeto (ou selecione um existente).
2. Configure a **Tela de permissão OAuth** (nome: `LifePlan`).
3. Em **Credenciais > Criar credenciais > ID do cliente OAuth**, escolha **Aplicativo da Web**.
4. Adicione em **URIs de redirecionamento autorizados**:
   ```text
   https://<SEU-PROJECT-REF>.supabase.co/auth/v1/callback
   ```
5. Copie o **Client ID** e o **Client Secret**.

### No Supabase Auth
1. Vá em **Authentication > Providers > Google**.
2. Ative o provedor e cole o **Client ID** e o **Client Secret**.
3. Vá em **Authentication > URL Configuration** e configure:
   - **Site URL:** `https://lifeplan.codigoprimordial.com`
   - **Redirect URLs:**
     - `http://localhost:3000/auth/callback`
     - `https://lifeplan.codigoprimordial.com/auth/callback`

4. Em **Authentication > Providers**, desative **Email** (o app usa apenas Google).
5. Não use curingas (`*`) nas Redirect URLs de produção.

## 4. Verificar isolamento entre usuários (RLS)

Após criar duas contas de teste com e-mails diferentes:
1. Cadastre uma meta e um hábito na Conta A.
2. Entre na Conta B e confirme que nenhum registro da Conta A é exibido.
3. No SQL Editor, confirme que todas as tabelas possuem `rowsecurity = true`:
   ```sql
   select tablename, rowsecurity
   from pg_tables
   where schemaname = 'public'
   order by tablename;
   ```
