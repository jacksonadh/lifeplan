# Changelog

Todas as mudanças relevantes do **LifePlan** serão documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o versionamento segue [SemVer](https://semver.org/lang/pt-BR/).

## [0.1.0] - 2026-12-29

### Adicionado
- Estrutura inicial do projeto com Next.js (App Router), React 19, TypeScript e Tailwind CSS.
- Sistema de design mobile-first com suporte a modo claro e escuro, navegação inferior no mobile e sidebar no desktop.
- Schema completo do banco PostgreSQL no Supabase (`profiles`, `planning_years`, `categories`, `goals`, `goal_milestones`, `habits`, `habit_logs`, `journal_entries`) com índices, triggers e políticas Row Level Security (RLS).
- Seed inicial das 9 categorias padrão.
- Autenticação real com Google OAuth via Supabase Auth, callback server-side e middleware de proteção de rotas.
- Onboarding inicial pós-login com opção consentida de carregar metas e hábitos de exemplo.
- Dashboard com indicadores reais, registro rápido de hábitos do dia, próximos prazos e gráfico de evolução mensal.
- Módulo de Metas com CRUD completo, arquivamento, filtros e etapas (marcos) com cálculo automático ou manual de progresso.
- Módulo de Hábitos com frequência diária/semanal/customizada, registro em um toque, histórico dos últimos 7 dias, sequência (streak) e consistência mensal.
- Módulo de Planejamento com visão por ano (trimestres), trimestre e mês.
- Módulo de Diário e reflexões com associação opcional a metas.
- Módulo de Relatórios com métricas reais, gráficos de consistência e progresso por categoria.
- Módulo de Perfil com edição de nome, carregamento opcional de exemplos, guia de instalação PWA e logout.
- Configuração PWA (Web App Manifest, ícones SVG, Service Worker e página `/offline`).
- Testes unitários com Vitest cobrindo as principais regras de negócio.
- Documentação de configuração do Supabase/Google OAuth e snippet de integração com a home do Código Primordial.
