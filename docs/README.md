# Docs index — ai-business-studio

> Estado honesto: scaffold local executavel de CRUD de Workspaces (sem IA,
> sem auth, sem deploy). Promocao exige PRD/decisao propria — ver backlog.

## Operacao / status
- [Backlog / pendencias e questoes de decisao](operations/backlog.md)
- [Verification (gates reais, smoke manual e o que NAO e coberto)](operations/verification.md)
- [Environment baseline](operations/env-baseline.md)
- [AIOX runtime policy](operations/aiox-runtime.md)

## Arquitetura e produto
- [Architecture](architecture/ARCHITECTURE.md) — componentes atuais (client/API/DB),
  fluxo local loopback e gates; sem capacidades alem do que o repo ja tem.
- Relatorio formal 2026-12-12 (inventario/auditoria/revisao) — **removido
  da arvore por seguranca** em `261f3c3` (2026-12-13); conteudo nao
  restaurado (historico git, consulta interna). Ver excecao declarada em
  [Reports (excecao declarada)](reports/README.md).
  — opcoes (1 manter endurecendo / 2 congelar / 3 consolidar), decisao
  adotada (Opcao 1 delimitada) e plano em fases 0–2. A Fase 1 (seam do
  server + testes reais) e a Fase 2 (portao de decisao/PRD) estao no backlog.

## Fora de docs/
- [README raiz](../README.md) · [CHANGELOG](../CHANGELOG.md) ·
  [SECURITY (reporte)](../SECURITY.md) · [CONTRIBUTING](../CONTRIBUTING.md)
- Codigo de produto: `src/client/` (web) e `src/server/` (API+DB).
  Quarentena: `aio-studio-bootstrap.ps1` (historico — nao executar).
- Aviso: `.aiox-core/` e espelhos sao runtime vendorizado (L1/L2). Nao editar a mao.

> Convencao: `operations/` = fonte viva; `reports/` = evidencia datada
> (nao reescrever, so acrescentar novos reports).
