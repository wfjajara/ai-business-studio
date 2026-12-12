# AIOX runtime policy — ai-business-studio

- **Versao instalada:** 5.4.1 (`project-development`), commit `44ca313`;
  skills sincronizadas em `9a9fd2c`.
- **Fonte:** Synkra AIOX (`aiox-core install` + sync global de skills).
- **Modelo:** snapshot copiado — 1.149 arquivos em `.aiox-core/` + espelhos
  (`.claude/` 137, `.agents/` 87, `.gemini/` 25, `.codex/` 24, demais 12);
  fonte unica: `.aiox-core`. Total vendor: 1.470 de 1.488 arquivos.
- **Politica:** nao editar manualmente artefatos gerados do runtime;
  atualizar via AIOX. Conteudo proprio vai em `src/`, `tests/`, `scripts/`,
  `docs/` e `.github/workflows/`.
- **Excecao L3 padronizada (2026-12-12):** `core-config.yaml` neste Windows —
  `docker_mcp: false`, `coderabbit_integration: false`.
- **Verificacao:** `type .aiox-core\version.json` (Windows) / conferir
  `version` e `mode`.
- **Deps do snapshot:** `.aiox-core` 3 alertas prod (1 high + 2 moderate);
  health-dashboard 14 (1 critical so em dev) — remediation via upgrade do
  snapshot / `dependabot.yml` criado nesta revisao, nunca edicao manual de
  lock sem teste. O app (raiz) auditou **0/160** limpo.
- **Nota:** `.claude/settings.json` rastreado e benigno (31B:
  `{"language": "english"}`) — verificado na auditoria; nao e segredo.
