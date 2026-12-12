# Verification - ai-business-studio

> ATENCAO: o gate automatizado atual **nao prova comportamento do produto**.
> Este documento separa o que cada comando realmente cobre.

## Gates automatizados (o que rodam de verdade)

```bash
npm test          # vitest run — HOJE: 1 teste placeholder expect(true)
                  # (tests/bootstrap.test.js). Cobre ZERO linhas de produto.
npm run build     # tsc --noEmit (so src/client + vite.config) && vite build
npm run typecheck # alias tsc --noEmit (adicionado nesta revisao)
npm run verify    # npm test && npm run build (adicionado nesta revisao)
npm run dev       # quem executa o produto: API :3001 + web :5173 (proxy /api)
```

Escopo do vitest correto desde `3c2a401`: so `tests/**` (o vendor
`.aiox-core` tem testes Jest-style e foi excluido). `build` prova
compilacao/typecheck do cliente; o `dist/` gerado **nao e servido** por
nada (sem `start`/`preview`/static no Fastify).

## Smoke manual (scripts PowerShell — NAO sao gate)

| Script | Exige | Efeito colateral |
|---|---|---|
| `scripts/quality-gate-v01.ps1` | API rodando em `127.0.0.1:3001` | **Cria** workspace no DB dev a cada execucao (sem limpeza — API nao tem DELETE) |
| `scripts/validate-workspace-v02.ps1` | API + workspace com UUID do autor pre-semeado | Em clone fresco falha por construcao (checks 3-6) |

Ambos com banner de quarentena/nota apos a revisao de 2026-12-12. Provisionar
por nome e Fase 1 (backlog).

## Evidencia medida em 2026-12-12 (clone fresco, Node v26.13.1)

```text
npm install   -> OK, 0 vulnerabilidades (root)
npm test      -> 1 passed (1)         # a tautologia — nao e prova de produto
npm run build -> OK (tsc + vite; dist/index.html + assets)
smoke API     -> GET /api/health 200 {"status":"online",...}
                 POST /api/workspaces 201 (workspace criado)
                 GET /api/workspaces 200 (lista com o registro)
                 processo encerrado; porta 3001 livre
```

A linha de smoke ficou no DB local gitignored
(`data/ai-business-studio.db`) — estado local, nao versionado.
Versoes de Node fora 22.12+/24/26+ **nao** foram testadas (20 LTS puro
quebra `node:sqlite` — declarado no README).

## CI remota

Zero workflows/runs existiam antes desta revisao (`.github/` so tinha
`agents/`); o billing account-wide nao e observavel neste repo. O
`ci.yml` novo (Node via `.nvmrc`, `npm ci`, `npm run verify`) roda
test+build — **nao reportar "CI verde" sem run com steps observada**.

## Baseline registrada

- 2026-12-12 (raio-x): 1.488 rastreados (1.470 vendor + 18 proprios);
  encoding dos vivos limpo apos remocao do BOM; audit raiz 0/160;
  `main` canonica (gh + ls-remote + API concordantes), `master` removida
  com SHA registrado.
