# AI Business Studio

> **STATUS (2026-12-12): MVP local em bootstrap — scaffold executável em desenvolvimento, sem PRD formal e sem deploy/publicação.**
> Disposição registrada em 2026-12-12: repositório mantido como scaffold local (`main` canônica);
> promoção a produto exige PRD/decisão própria; arquivar é a alternativa se o produto for abandonado.

## O que é

- Web React + Vite (`src/client/App.tsx`, `index.html`, `vite.config.ts`): CRUD local de Workspaces via `/api/workspaces` (lista/cria/abre/edita; sem DELETE).
- API local Fastify (`src/server/index.js` + `src/server/database.js`, porta 3001, loopback): `/api/health` e CRUD de Workspaces em SQLite local (`node:sqlite`, `data/ai-business-studio.db`).
- Runtime AIOX vendorizado (`.aiox-core/`, instalado como project-development) e skills de IDE sincronizadas (`.claude/`, `.agents/`).

## Como rodar

```bash
npm install
npm run dev        # API (porta 3001) + web Vite em paralelo
npm run dev:api    # só a API
npm run dev:web    # só a web
npm test           # vitest (1 teste placeholder hoje — ver docs/operations/verification.md)
npm run build      # tsc --noEmit + vite build (gera dist/; nada serve o dist — so dev roda o produto)
npm run verify     # npm test + npm run build
```

> **Pre-requisito de runtime:** Node conforme `.nvmrc`/`engines` (vite `^20.19 || >=22.12`; vitest `^22.12 || ^24 || >=26`; `node:sqlite` exige `>=22.5`). Node 20 LTS puro NAO roda `dev:api`/testes. Nesta revisao validado em Node 26.13.1.

## Estado conhecido (verificado em 2026-12-12)

- Sem `docs/prd/` e sem PRD formal de produto; sem deploy ou publicação npm.
- Branch `main` é descendente de `master` (2 commits à frente: sync de skills + este registro de disposição) e é a branch canônica registrada; a branch remota `master` foi removida na revisão de 2026-12-12 (SHA `3c2a40122a699cf8b98c1e282d2c54afbdd31155` preservado no historico e alcancavel pela tag de preservacao).
- `aio-studio-bootstrap.ps1` é artefato HISTORICO do bootstrap inicial — NAO executar (raiz hardcoded, sobrescreve o manifesto, templates v0). `bootstrap-report.txt` e untracked/gitignored (nao e evidencia versionada).
- Docs operacionais: [backlog](docs/operations/backlog.md) · [env-baseline](docs/operations/env-baseline.md) · [verification](docs/operations/verification.md) · [runtime AIOX](docs/operations/aiox-runtime.md).
