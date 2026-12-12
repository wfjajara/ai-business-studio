# Environment baseline - ai-business-studio

Fonte unica de ambiente deste repo. O `.env.example` anotado aponta para ca.

## Codigo proprio: ZERO variaveis de ambiente

Censo 2026-12-12: grep `process.env`/`import.meta.env` em `src/` = **0
matches**. Sem `dotenv`, sem `--env-file`:

| Config | Valor atual (hardcoded) | Onde |
|---|---|---|
| Porta da API | `3001` (loopback `127.0.0.1`) | `src/server/index.js` |
| Porta web (dev) | `5173` `strictPort`, proxy `/api` -> `3001` | `vite.config.ts` |
| Banco SQLite | `data/ai-business-studio.db` (criado na importacao) | `src/server/database.js` |

`PORT`/`HOST`/path do DB via env e backlog (Fase 2, junto da decisao de
produto/auth) — nao inventar configurabilidade que o codigo nao tem.

## `.env.example`: template vendor AIOX (18 chaves, 0 consumidas pelo app)

| Grupo | Chaves |
|---|---|
| Provider/LLM (template) | `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `EXA_API_KEY`, `CONTEXT7_API_KEY` |
| Backend/templates | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CLICKUP_API_KEY`, `N8N_API_KEY`, `N8N_WEBHOOK_URL`, `RAILWAY_TOKEN`, `VERCEL_TOKEN`, `SENTRY_DSN` |
| Runtime/tooling | `GITHUB_TOKEN`, `NODE_ENV`, `AIOX_VERSION` |

Nenhuma e lida por `src/`; servem ao tooling AIOX local. Mantido anotado
(nao podado nesta onda — poda e decisao D5 do backlog).

## Runtime real

| Superficie | Runtime |
|---|---|
| App (dev) | Node conforme `.nvmrc` 24 / `engines` (`^22.12 || ^24 || >=26`); `node:sqlite` exige `>=22.5`. Validado em Node 26.13.1 nesta revisao |
| Build | `tsc --noEmit && vite build` -> `dist/` (gitignored; nada serve o dist) |
| Testes | vitest com escopo so em `tests/**` (vendor excluido, commit `3c2a401`) |

## Arquivos locais

- `.env` — **ausente em clone fresco**; gitignored (`.env.*` generico +
  `!.env.example` desde 2026-12-12). Nenhum `.env` real no historico.
- `data/ai-business-studio.db` — criado em runtime, gitignored (`data/`,
  `*.db`). A revisao de 2026-12-12 deixou 1 linha de smoke local nele.
