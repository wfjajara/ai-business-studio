# AI Business Studio

> **STATUS (2026-12-12): MVP local em bootstrap — scaffold executável em desenvolvimento, sem PRD formal e sem deploy/publicação.**
> Disposição registrada em 2026-12-12: repositório mantido como scaffold local (`main` canônica);
> promoção a produto exige PRD/decisão própria; arquivar é a alternativa se o produto for abandonado.

## O que é

- Web React + Vite (`App.tsx`, `index.html`, `vite.config.ts`) que verifica a API local em `/api/health`.
- API local Fastify (`index.js`, porta 3001) respondendo status `online` em modo local.
- Runtime AIOX vendorizado (`.aiox-core/`, instalado como project-development) e skills de IDE sincronizadas (`.claude/`, `.agents/`).

## Como rodar

```bash
npm install
npm run dev        # API (porta 3001) + web Vite em paralelo
npm run dev:api    # só a API
npm run dev:web    # só a web
npm test           # vitest
npm run build      # tsc --noEmit + vite build
```

## Estado conhecido (verificado em 2026-12-12)

- Sem `docs/prd/` e sem PRD formal de produto; sem deploy ou publicação npm.
- Branch `main` contém `master` (está 1 commit à frente: sync de skills AIOX) e é a branch canônica registrada nesta disposição.
- `aio-studio-bootstrap.ps1` e `bootstrap-report.txt` são artefatos do bootstrap inicial, mantidos como evidência de origem.
