# Contribuindo

- Branches curtas a partir de `main` (`feat/<slug>` ou `fix/<slug>`); PRs pequenos e com prazo.
- Nunca commite segredos, tokens ou arquivos `.env`.
- Pre-requisito de runtime: Node conforme `.nvmrc` (24) e `engines` do `package.json` (lockfile: vite `^20.19 || >=22.12`, vitest `^22.12 || ^24 || >=26`, `node:sqlite` exige `>=22.5`).
- Gate local: `npm run verify` (= `npm test && npm run build`). Desde a Fase 1 (2026-12-12) `npm test` roda 9 testes reais da API (`tests/workspaces.test.js`, ver `docs/operations/verification.md`); ao tocar `src/server/`, rode tambem o smoke manual da API.
- `npm run build` so prova compilacao: o `dist/` nao e servido por nada; quem executa o produto e `npm run dev`.
- Scripts PowerShell em `scripts/` sao smoke MANUAL (exigem API rodando; `quality-gate-v01.ps1` cria workspace no DB dev). Nao sao gate de CI.
- **Nunca execute** `aio-studio-bootstrap.ps1` como esta (quarentena no cabecalho do arquivo; raiz hardcoded, sobrescreve o manifesto, templates v0).
- Codigo de produto vive em `src/client/` e `src/server/`; entrypoints da raiz nao existem mais (duplicatas mortas removidas na revisao de 2026-12-12).
- Merge somente com checks verdes no escopo tocado. Não edite manualmente o runtime vendorizado (`.aiox-core/`, `.agents/`, `.claude/` etc.) — ver `docs/operations/aiox-runtime.md`.
