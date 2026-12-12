# Revisao formal 2026-12-12 - inventario, auditoria e revisao (raio-x multi-lente)

Repo: `wfjajara/ai-business-studio` (privado, criado 2026-12-11).
Clone fresco em `orca/projects/ai-business-studio`; HEAD auditado
`1f704d4d9d2383d875402769115599ae00c8f97e`. Padrao aplicado:
`aio-setup-playbook/aiox/repo-structure-standard.md` (P0/P1 adaptado a
scaffold local). Autorizacao do CEO: correcoes seguras e reversiveis;
nenhuma decisao de produto, plano, visibilidade ou juridica tomada aqui.

## 1. Inventario (medido)

| Item | Evidencia |
|---|---|
| Arquivos rastreados | 1.488 (1.470 vendor AIOX + 18 proprios) |
| Vendor | `.aiox-core/` 1.149 + `.claude/` 137 + `.agents/` 87 + `.gemini` 25 + `.codex` 24 + `.cursor`/`.antigravity`/`.kimi`/`.github/agents` 12 cada |
| Proprios | `src/client` (App.tsx, main.tsx), `src/server` (index.js, database.js), `tests/bootstrap.test.js`, `scripts/` (2 .ps1), raiz (App.tsx/index.js mortos, index.html, vite.config.ts, tsconfig.json, package.json(+lock), aio-studio-bootstrap.ps1, README, .env.example, .gitignore) |
| Produto real | CRUD local de UMA entidade (Workspace): Fastify loopback :3001 + `node:sqlite` (`data/ai-business-studio.db`) + React/Vite :5173. Zero IA, zero auth, zero roteamento, zero env vars lidas pelo codigo |
| Historico | 5 commits em `main`; `master` @ `3c2a401` 100% ancestral (behind 2 / ahead 0). Nenhum PR jamais aberto |
| Remote/default | `gh repo view` + `ls-remote --symref` + API concordantes: default = `main` |
| Gate medido (clone fresco, Node v26.13.1) | `npm install` OK 0 vulns; `npm test` 1 passed (tautologia); `npm run build` OK; smoke API: health 200, POST 201, GET 200; processo encerrado, porta livre |

## 2. Auditoria por lente (achados)

### Lente estrutura/docs
- ALTA README descrevia o app **morto** (raiz `App.tsx`/`index.js` health-only) e nao o vivo (`src/client` + `src/server` CRUD).
- ALTA Piso de Node ausente (sem `engines`/`.nvmrc`) contra lockfile (`node:sqlite` exige >=22.5; vitest `^22.12||^24||>=26`) — Node 20 puro quebra apesar de "scaffold executavel".
- ALTA Sem gate de verificacao; `validate-workspace-v02.ps1` com UUID do DB do autor (vermelho por construcao em clone fresco).
- ALTA `aio-studio-bootstrap.ps1` inseguro: `$Root` hardcoded p/ caminho antigo, sobrescreve `package.json`, `npm install` sem pin, templates v0 regressivos.
- MEDIA Sem `docs/` (backlog/env/verification/runtime), sem CHANGELOG/LICENSE/governanca, sem CI; 9 blobs proprios com BOM; sem `.gitattributes`/`.editorconfig`; `bootstrap-report.txt` citado como evidencia mas untracked/gitignored; contagem de branch errada no README.
- Positivo: escopo do vitest correto (`3c2a401`), comandos do README conferem com `package.json`, bytes vivos limpos (mojibake provado era so no morto da raiz: U+00C3 duplo-encodado + BOM).

### Lente git/CI/seguranca/deps
- Sem CRITICA: nenhum segredo rastreado (historico so tem `.env.example`), worktree limpa, 3 lockfiles rastreados.
- ALTA Zero CI (`.github/` so `agents/`; 0 workflows/runs — billing account-wide invisivel aqui); stack de seguranca do GitHub desligada no plano (protection/scanning/vuln-alerts/dependabot 403 ou desabilitados); `main` canonica so por declaracao.
- ALTA `.gitignore` furado: `.env.production`, `credentials.json`, `id_rsa`, `.npmrc`, `service-account.json` etc. passariam num `git add .` futuro.
- Deps: raiz audit **0/160 limpo**; `.aiox-core` 3 (1 high/2 moderate, prod); health-dashboard 14 (1 critical so em dev, 8 high). Sem `dependabot.yml`. Commits nao assinados (5/5 `N`); tag de preservacao e lightweight.
- `master` 100% contida em `main` — remocao segura com SHA registrado.

### Lente codigo/arquitetura/produto
- CRITICA epistemica: `npm test` = `expect(true)` — verde nao prova nada; gates reais sao 2 scripts PS manuais fora do `package.json`, um mutando o DB dev e outro preso a UUID do autor.
- ALTA Entrypoints mortos duplicados na raiz; server intestavel por construcao (listen + abertura de DB na importacao); build orfao (`dist/` nao servido — so dev executa); `.env.example` vendor com 18 chaves e 0 consumidas; bootstrap perigoso (acima).
- MEDIA `App.tsx` monolito 409 linhas com forms duplicados compartilhando state; validacao server fina (sem schema/enum/DELETE); `tsconfig` inclui `src/shared` inexistente; sem lint.
- Positivo a preservar: binds `127.0.0.1` nas duas pontas, 100% prepared statements, labels acessiveis, `strict` no cliente.

## 3. Sugestoes de arquitetura da equipe (opcoes)

- **Opcao 1 — Manter o scaffold e endurecer o shell (sem features):** custo baixo (~15 arquivos proprios), reversivel via git/tag; deixa a futura decisao de produto barata. Contras: risco de zombie bem-testado; carrega 1.470 arquivos vendor.
- **Opcao 2 — Congelar como placeholder/docs-only ja:** snapshot ja existe. Contras: freeze nao conserta bootstrap perigoso, duplicatas mortas nem testes falsos; codigo apodrece sem pin de Node.
- **Opcao 3 — Consolidar em outro repo AIO:** Contras: nenhum repo-alvo nomeado/evidenciado em arquivo proprio — bloqueada por decisao do dono; churn desproporcional p/ 18 arquivos.

**Recomendacao adotada: Opcao 1 delimitada — "congelar features, endurecer o shell".**
Sem PRD aprovado nao ha feature nova nem promocao. Fases: **0** quarentena e
honestidade (esta onda) → **1** seam testavel do server + testes reais de
caracterizacao (ciclo proprio) → **2** portao de decisao (PRD promove;
sem PRD congela Opcao 2 ou consolida Opcao 3 so com alvo nomeado pelo dono).

## 4. Fase 0 aplicada nesta onda (segura/reversivel)

Tag `preservation/ai-business-studio-2026-12-12` @ `1f704d4...` pushada antes
de tudo. Removidos mortos (`App.tsx`, `index.js` da raiz — recuperaveis da
tag/historico); branch remota `master` removida (SHA
`3c2a40122a699cf8b98c1e282d2c54afbdd31155` preservado; recriar = push desse
SHA p/ `refs/heads/master`); banners de quarentena nos 3 scripts historicos;
Node pinado (`.nvmrc` 24 + `engines` espelhando o lockfile); README corrigido
(app vivo, CRUD, piso de Node, build nao servido, contagens); BOM removido
dos 7 arquivos proprios restantes; `.editorconfig`/`.gitattributes`;
estrutura P0/P1 (este relatorio, backlog, env-baseline, verification,
aiox-runtime, CHANGELOG, LICENSE all-rights-reserved privado, SECURITY,
CONTRIBUTING, CODEOWNERS); `ci.yml` (Node via `.nvmrc`, `npm ci`, verify) e
`dependabot.yml` (3 manifests + actions); scripts `typecheck`/`verify`;
`.gitignore` de credenciais; `.env.example` anotado como vendor;
flags Windows no `core-config.yaml` (docker/coderabbit off — L3 padrao).

Nenhum codigo de produto alterado em comportamento (so BOM/bytes de mortos).
Gate pos-onda: `npm run verify` executado localmente (ver verification.md);
CI remota nao afirmada sem run observada (zero runs historicos neste repo).

## 5. Decisoes do CEO registradas (nao executadas aqui)

D1 produto (manter/promover-com-PRD/arquivar) · D2 plano/visibilidade +
signing (protection/scanning exigem Pro ou publico) · D3 LICENSE definitiva ·
D5 poda do `.env.example` · D6 destino do bootstrap (reescrever vs arquivar) ·
D8 footprint vendor (1.470/1.488; manter vs reduzir espelhos de skills).
Detalhes e fases no `docs/operations/backlog.md`.
