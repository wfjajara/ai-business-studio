# Backlog operacional - ai-business-studio

Documento vivo de pendencias (padrao P1 do `aio-setup-playbook/aiox/repo-structure-standard.md`).
Criado na revisao multi-lente de 2026-12-12 (CEO autorizou correcoes seguras;
decisoes de produto/financeiras ficam explicitas e nao foram tomadas aqui).

> Disposicao adotada (Opcao 1 delimitada da equipe): **congelar features,
> endurecer o shell**. Sem PRD aprovado nao ha feature nova nem promocao;
> o portao de decisao e a Fase 2 abaixo.

## Feito na revisao de 2026-12-12 (Fase 0 - quarentena e honestidade)

- [x] Tag `preservation/ai-business-studio-2026-12-12` @ `1f704d4...` pushada
      antes da onda; branch remota `master` removida (100% ancestral de
      `main`; SHA `3c2a40122a699cf8b98c1e282d2c54afbdd31155` preservado no
      historico/tag - recriar = push desse SHA p/ `refs/heads/master`).
- [x] Removidos entrypoints mortos da raiz (`App.tsx`, `index.js` v0
      health-only; o `App.tsx` era mojibake double-encoded em bytes).
      Recuperaveis da tag/historico. Vivo: `src/client/App.tsx`.
- [x] Quarentena com banner: `aio-studio-bootstrap.ps1` (NAO executar),
      `scripts/validate-workspace-v02.ps1` (UUID do autor - invalido em
      clone fresco), `scripts/quality-gate-v01.ps1` (smoke manual que
      muta o DB dev).
- [x] Node pinado por evidencia do lockfile: `.nvmrc` 24 + `engines`
      (`^22.12.0 || ^24.0.0 || >=26.0.0`, espelha vitest 5.1.2). Validado
      nesta onda em Node 26.13.1 (install/test/build/smoke da API).
- [x] README corrigido (app vivo, CRUD, piso de Node, build nao servido,
      contagens de branch/commit, `bootstrap-report.txt` fora do registro).
- [x] BOM removido dos 7 arquivos proprios restantes gerados por PS 5.1;
      `.editorconfig`/`.gitattributes` criados.
- [x] Estrutura P0/P1 adaptada: este backlog, env-baseline, verification,
      aiox-runtime, relatorio formal, CHANGELOG, LICENSE, SECURITY,
      CONTRIBUTING, CODEOWNERS, `ci.yml`, `dependabot.yml`, scripts
      `typecheck`/`verify`.
- [x] `.gitignore` de credenciais (`.env.*` generico etc.); `.env.example`
      anotado como vendor (o app usa zero env vars); `core-config.yaml`
      Windows (docker/coderabbit off).

## CRITICA - evidencia de verificacao (Fase 1 CONCLUIDA 2026-12-12, autorizacao CEO)

- [x] **CRITICA epistemica resolvida**: seam minimo aplicado sem mudar
      comportamento — `database.js` exporta `createDb(path)` (+ default
      intacto), `server/index.js` exporta `createApp(db)` com `listen`
      apenas no wrapper main (mesma porta/host); testes reais em
      `tests/workspaces.test.js` (9 casos via `app.inject` + DB temporario:
      health, POST 201 com trim, 400 nome vazio POST+PUT, GET list/:id,
      404, PUT preservando id/status); tautologia removida. Evidencia:
      `npm test` 9 passed; `quality-gate-v01.ps1` 9/9 PASS e
      `validate-workspace-v02.ps1` 8/8 PASS contra a API real (wrapper main).
- [x] `validate-workspace-v02.ps1` agora provisiona por nome
      (find-or-create) — UUID do autor removido; check de listagem relido
      apos provisionar (bug exposto e corrigido na Fase 1).
- [x] `tsconfig.json` sem o include morto `src/shared`.

## ALTA - Fase 1/2 (nao executar sem ciclo/decisao propria)

- [ ] **Build orfao**: `dist/` do `npm run build` nao e servido (sem
      `@fastify/static`, sem `start`/`preview`). So com PRD (Fase 2):
      servir pelo Fastify + `start`.
- [ ] **Configurabilidade zero**: portas 3001/5173 e path do DB hardcoded;
      zero env vars no codigo. `PORT`/`HOST` via env so na Fase 2 (com
      decisao de auth antes de qualquer bind nao-loopback).
- [ ] **CI remota nao observada**: `ci.yml` criado nesta onda; antes havia
      ZERO workflows/runs neste repo (billing account-wide nem se
      manifesta aqui). Nunca afirmar CI verde sem run com steps.
- [ ] **Seguranca do GitHub desligada no plano**: protection 403 (Pro/
      publico), secret scanning/vuln alerts/dependabot alerts/code
      scanning desabilitados, commits nao assinados. Decisao CEO de
      plano/signing (D2).
- [x] **Deps vendor - triagem Dependabot executada 2026-12-13** (autorizacao
      CEO, teste por branch no diretorio afetado): mergeados #1 checkout 7,
      #2 setup-node 7, #5 tar 8.1.6 (smoke create/list OK), #4 globals 17
      (lint OK), #9 @eslint/js 10.0.1 (lint OK), #6 react-router-dom 7.18.7
      (ci+build OK, APIs usadas compativeis). Fechados com evidencia: #10
      plugin-react 6 (ERESOLVE: exige vite ^8), #7 react-dom 19 (ERESOLVE:
      exige react ^19 pareado), #8 execa 10 e #3 inquirer 15 (quebram padrao
      CJS vendor - namespace sem funcao/prompt; aguarda sync AIOX).
      Pos-merge medido: raiz 0, health-dashboard 11 (1 critical dev restante
      na cadeia vite 7 - depende do bump pareado rejeitado no #10),
      `.aiox-core` 2 moderate. Nenhum PR aberto restante.

## MEDIA - produto (ciclo de produto, nao estruturar por cima)

- [ ] `src/client/App.tsx` monolito (~409 linhas): forms criar/editar
      duplicados compartilhando o mesmo state; extrair componentes/hooks
      e camada de cliente de API quando houver ciclo de produto.
- [ ] Validacao server fina: sem schema/enum/tamanho (`type` aceita
      qualquer string), sem DELETE/paginacao/error-handler global.
      Positivo a preservar: 100% prepared statements.
- [x] ~~`tsconfig` inclui `src/shared` inexistente e exclui o server JS~~
      **Superseded em 2026-12-13:** o `tsconfig.json` atual inclui apenas
      `src/client` e `vite.config.ts` (sem `src/shared`, que nao existe no
      repo); o server JS fica fora do typecheck de proposito (cliente TS).
      Resta apenas a decisao separada sobre lint (sem lint hoje).

## Decisoes do CEO (nao executar unilateralmente)

- **D1 Produto**: manter scaffold local / promover com PRD formal /
  arquivar. Congelar features ate decidir (Fase 2 = portao).
- **D2 Plano/visibilidade + signing**: Pro vs publico vs aceitar risco
  solo/privado; politica de commits assinados (futuros, sem reescrever).
- **D3 LICENSE**: aviso all-rights-reserved adotado nesta onda (padrao dos
  repos privados); definitiva so por decisao juridica do dono.
- **D5 `.env.example`**: anotado como vendor (nao podado); podar p/ app
  (quase vazio) e decisao futura com o env-baseline.
- **D6 Bootstrap**: banner de quarentena aplicado; reescrever
  (`$PSScriptRoot`, templates atuais) ou arquivar = decisao propria.
- **D8 Footprint vendor**: 1.470/1.488 arquivos sao runtime/espelhos AIOX
  (`.claude/skills` duplica `.agents/skills` x87). Manter (scaffold
  project-development) vs reduzir = decisao de forma do repo.
- **D9 Clone canonico (S1, registrado 2026-12-13)**: ha clone duplicado
  local do studio registrado na revisao; decidir qual e o canonico antes
  de remover qualquer um. Ate a decisao, nenhum clone e deletado.

## Nunca na rotina de manutencao

- Executar `aio-studio-bootstrap.ps1` (quarentena) ou tratar os `.ps1` de
  `scripts/` como gate de CI (manuais, um muta o DB dev, outro tem UUID
  do autor).
- Afirmar "testes verdes" como prova de comportamento (tautologia) ou
  "CI verde" sem run observada.
- Bind nao-loopback / deploy / qualquer feature de IA sem PRD aprovado.
- Editar vendor L1/L2 (exceto flags L3 + audit fix lockfile-only).

## Registro 2026-12-13 (onda estate - manutencao)

- [x] **Secret scanning + push protection + Dependabot security updates habilitados** no GitHub (security_and_analysis = enabled nos tres) e Dependabot alerts ativados - ver padrao em aio-setup-playbook/aiox/repo-structure-standard.md (secao seguranca de repositorio).
- [x] **PRs draft obsoletos de 2026-11-27 fechados como superseded** quando aplicavel (conteudo ja incorporado em main); nenhum merge forcado.
- [x] **Correcoes seguras desta onda** aplicadas e verificadas localmente (verify ALL OK onde existe).

## Registro 2026-12-15 (repo-maintainer - ciclo diario)

- [x] **Link morto pos-remocao de seguranca corrigido em branch/PR**:
      `docs/README.md` linkava `reports/REVIEW-2026-12-12-INVENTORY-AUDIT.md`
      removido em `261f3c3` (2026-12-13). Criada excecao declarada
      `docs/reports/README.md` (conteudo nao restaurado), referencia anotada
      preservando a alegacao historica, `scripts/verify-structure.mjs`
      endurecido (exige `docs/reports/README.md` + links relativos de
      `docs/README.md` resolvem). Baseline `npm run verify` ALL OK era cega
      a classe; pos-correcao ALL OK + plantas negativas FAIL (ver PR).
      Merge aguarda CEO. Molde: `aio.io` PR #29.
