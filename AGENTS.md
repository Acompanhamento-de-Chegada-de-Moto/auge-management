# Auge Management System

Leia este guia e os documentos em `docs/` antes de alterar a aplicação. Em caso
de divergência com descrições antigas, a estrutura e o comportamento atuais do
código são a referência; atualize a documentação quando mudar uma decisão.

## Stack

- Next.js 16 App Router, React 19 e TypeScript strict.
- Tailwind CSS 4, daisyUI 5 e HTML nativo acessível.
- Better Auth, Prisma 7 e PostgreSQL.
- React Hook Form + Zod para formulários. Biome para lint e formatação.
- pnpm como gerenciador de pacotes.

## Estrutura atual

```text
app/
  (app)/                 # BDC, estoque, dashboard, equipe e suporte autenticados
    bdc/_actions/        # Mutações BDC via Server Actions
    inventory/_actions/  # Mutações de estoque via Server Actions
    squad/_actions/      # Mutações administrativas e check-in
    support/_actions/    # Mutações de suporte
  (auth)/sign-in/        # Autenticação
  (public)/              # Acompanhamento e check-in públicos
  api/                   # Better Auth, upload, busca de chassi e cron
  data/                  # Fachadas de consulta com guards
components/              # Componentes compartilhados; nomes de arquivo kebab-case
lib/
  auth/                  # Better Auth server/client e URL base
  data/                  # DAL Prisma; sem resolução de sessão
  db/                    # Cliente Prisma
  domain/                # Regras e mapeamentos de domínio
  integrations/          # Serviços externos
  server/                # Adaptadores seguros de Server Actions e cache
  services/              # Validação e orquestração das mutações
  shared/                # Tipos, constantes e utilitários comuns
validators/              # Schemas Zod compartilhados entre UI e servidor
```

Componentes usados por uma rota ficam em `app/<rota>/_components/`; os
compartilhados ficam em `components/`. Nomes de arquivos de componentes usam
`kebab-case`; nomes de componentes e exports React usam PascalCase.

## Fluxo de dados

```text
UI → Server Action → lib/services → lib/data → Prisma
Página → app/data (guard) → lib/data → DTO → UI
```

- Server Actions são a única entrada para mutações da aplicação.
- Não crie Route Handlers REST para repetir mutações. Route Handlers ficam para
  Better Auth, upload multipart, busca interativa de chassi e cron.
- Services validam entrada com Zod, aplicam regras de negócio e invalidam cache.
- DAL usa `server-only`, acessa Prisma e não resolve sessão/autorização.
- Toda Action verifica sessão, papel exigido, limite de requisições e tamanho do
  payload. Não confie em IDs, papéis ou identidade enviados pelo cliente.
- Listagens são consultadas em Server Components; filtros e paginação usam URL.
- Tabelas são componentes de apresentação. Não use TanStack React Query.
- Consulte `docs/architecture.md` para cache, renderização e responsabilidades.

## Regras de domínio

- No check-in, `arrivedAt` representa o recebimento real; previsão não substitui
  nem desfaz a chegada. Atrasos usam `America/Sao_Paulo` e são persistidos pelo
  cron. Consulte `docs/check-in.md`.
- O documento do cliente pode ser CPF ou CNPJ. Preserve a compatibilidade da
  coluna existente e consulte `docs/customer-documents.md` antes de tocar schema,
  importação ou validação documental.
- Uma motocicleta pode existir sem cliente. Regras de previsão e estoque devem
  respeitar o estado atual salvo no banco.
- Use `date-fns` para datas de formulário e `dayjs` para comparações existentes;
  mantenha as regras de fuso centralizadas no domínio.
- Use daisyUI, foco visível e elementos HTML nativos acessíveis. Não instale
  shadcn ou Radix.

## Comandos

```bash
pnpm dev
pnpm lint
pnpm format
pnpm typecheck
pnpm test
pnpm build:ci
```

`pnpm build` aplica migrations no banco configurado; não use como validação local.
Não rode testes ou verificações sem solicitação explícita. Não faça commit sem
pedido do usuário.

## Commits

Use Conventional Commits, por exemplo `feat(bdc): ...`, `fix(inventory): ...`,
`refactor: ...` ou `chore: ...`.
