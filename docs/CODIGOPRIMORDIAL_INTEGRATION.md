# Integração com a Home do Código Primordial

Como o repositório do site principal (`https://www.codigoprimordial.com/`) é separado do repositório do LifePlan, utilize o conteúdo abaixo para adicionar o card do **LifePlan** na seção de Projetos do site principal, preservando o padrão visual existente.

## Dados do Projeto

- **Nome:** LifePlan
- **Descrição:** Uma aplicação para transformar objetivos em planos de ação, desenvolver hábitos e acompanhar sua evolução pessoal.
- **Categoria:** Produtividade / Projeto pessoal
- **Tags sugeridas:** `Next.js`, `TypeScript`, `Tailwind CSS`, `Supabase`, `PWA`
- **Link:** `https://lifeplan.codigoprimordial.com/`

## Exemplo de Objeto de Dados (caso a lista de projetos seja baseada em array)

```ts
{
  title: "LifePlan",
  category: "Produtividade / Projeto pessoal",
  description:
    "Uma aplicação para transformar objetivos em planos de ação, desenvolver hábitos e acompanhar sua evolução pessoal.",
  tags: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "PWA"],
  href: "https://lifeplan.codigoprimordial.com/",
  external: true,
}
```

## Checklist de Publicação do Subdomínio

1. Publicar o repositório `lifeplan` na Vercel (ou provedor compatível com Next.js).
2. Configurar o domínio personalizado `lifeplan.codigoprimordial.com`.
3. Criar o registro DNS `CNAME` `lifeplan` apontando para o destino fornecido pela Vercel.
4. Configurar as variáveis de ambiente de produção:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL=https://lifeplan.codigoprimordial.com`
5. Confirmar que `https://lifeplan.codigoprimordial.com/auth/callback` está liberado nas **Redirect URLs** do Supabase Auth.
