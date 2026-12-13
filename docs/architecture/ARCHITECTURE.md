# Arquitetura — ai-business-studio

> Estado honesto (2026-12-13): scaffold local executavel de CRUD de
> Workspaces. Sem PRD formal, sem auth, sem deploy/publicacao. Disposicao
> registrada em 2026-12-12: `main` canonica local; promocao a produto exige
> PRD/decisao propria; arquivar e a alternativa se o produto for abandonado
> (ver `docs/operations/backlog.md`, decisoes D1/D2). Este documento descreve
> apenas o que existe no repo hoje — nenhuma capacidade nova e afirmada aqui.

## Componentes

| Camada | Onde | Fatos verificaveis |
|---|---|---|
| Web (client) | `src/client/` (`App.tsx`, `main.tsx`), `index.html` | React 19 + Vite, TypeScript estrito (`tsconfig.json` inclui so `src/client` + `vite.config.ts`). Dev em loopback `127.0.0.1:5173` (`strictPort`), proxy `/api` -> `127.0.0.1:3001`. |
| API (server) | `src/server/index.js` | Fastify 5 em loopback `127.0.0.1:3001`. `createApp(database, options)` e o seam injetavel: testes passam um DB temporario. Rotas: `GET /api/health`, `GET /api/workspaces`, `GET /api/workspaces/:id`, `POST /api/workspaces`, `PUT /api/workspaces/:id` (sem DELETE). |
| Persistencia | `src/server/database.js` | `node:sqlite` (`DatabaseSync`); `createDb(path?)` cria diretorio + tabela `workspaces` (`IF NOT EXISTS`, FK ligada). Default `data/ai-business-studio.db` (`data/` ignorado no git). |
| Testes | `tests/` | Vitest coleta somente `tests/**` (`test.include` no `vite.config.ts`); o runtime vendorizado `.aiox-core/` traz testes Jest-style que nao devem ser coletados. |
| Runtime AIOX | `.aiox-core/` + espelhos de skills | Vendor L1/L2 instalado como project-development: nao editar a mao (ver `docs/README.md`). |

## Fluxo local

1. API sobe apenas quando `src/server/index.js` e executado diretamente
   (wrapper `main`): cria o DB via `createDb()` e escuta em
   `127.0.0.1:3001`. Importar o modulo nao abre o banco (removido o
   side-effect `export const db = createDb()` em 2026-12-13).
2. Web dev (`npm run dev:web`) serve o client em `127.0.0.1:5173` e faz
   proxy de `/api` para a API local.
3. `npm run dev` sobe API + web juntos via `concurrently`.

## Gates

- `npm run verify` encadeia, nesta ordem: `scripts/verify-structure.mjs`
  (superficie obrigatoria do repo + guards do seam do server) ->
  `npm test` (Vitest) -> `npm run build` (`tsc --noEmit` + `vite build`).
  Detalhe e limites em `docs/operations/verification.md`.

## Decisoes abertas (nao sao arquitetura decidida)

- D1 Produto: manter scaffold / promover com PRD / arquivar.
- D2 Plano/visibilidade + signing.
Ambas em `docs/operations/backlog.md` — nao executar unilateralmente.
