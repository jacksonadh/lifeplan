# Como contribuir

Obrigado pelo interesse no LifePlan! Correções, melhorias e sugestões são bem-vindas.

Para mudanças grandes, abra uma issue antes, para alinharmos a ideia.

## Preparar o ambiente

Requer Node.js 24 (o CI usa essa versão) e um projeto [Supabase](https://supabase.com) próprio. O plano gratuito é suficiente, e você não precisa de acesso ao ambiente de produção.

1. Faça um fork do repositório e clone-o.
2. Instale as dependências com `npm ci`.
3. Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` com os dados do seu projeto.
4. Execute as migrations e configure o login com Google seguindo [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).
5. Inicie com `npm run dev`.

`SUPABASE_SERVICE_ROLE_KEY` e `LIFEPLAN_OWNER_EMAIL` só são usadas pelo seed opcional. Deixe-as vazias.

## Enviar uma mudança

1. Crie uma branch a partir da `main`.
2. Antes de abrir o PR, execute:

   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

3. Abra o PR explicando o que mudou, por que mudou e como você testou. Inclua capturas de tela se a interface mudar.

## Cuidados com segurança

- Nunca inclua chaves, arquivos `.env` ou dados pessoais em commits, issues ou capturas de tela.
- Mudanças no banco vão em uma **nova** migration; não edite as existentes. Toda tabela com dados de usuário precisa de Row Level Security.
- Valide com Zod os dados recebidos pelas server actions.
- Encontrou uma vulnerabilidade? Não abra uma issue: siga o [SECURITY.md](SECURITY.md).

Ao contribuir, você concorda que sua contribuição será distribuída sob a [licença MIT](LICENSE).
