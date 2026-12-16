# Reports — ai-business-studio (excecao declarada)

> **Excecao declarada (padrao estate, `repo-structure-standard.md` P0):**
> relatorios datados futuros entram aqui como `YYYY-MM-DD-<slug>.md`,
> imutaveis (nunca reescrever evidencia antiga; acrescentar arquivo novo).

## Estado atual

- O relatorio historico `REVIEW-2026-12-12-INVENTORY-AUDIT.md` foi
  **removido da arvore por seguranca** no commit `261f3c3`
  (2026-12-13, "security: remove internal audit report from public tree";
  o arquivo fora criado em `40bc5db`, 2026-12-12)
  e **nao e restaurado aqui** — restaura-lo reverteria a remocao de seguranca.
- O conteudo permanece recuperavel no historico git, para consulta interna
  pontual via `git show`, sem republicar na arvore de trabalho.
- A referencia antiga a esse arquivo em `docs/README.md` foi anotada como
  removida da arvore, preservando a alegacao historica
  (ciclo `repo-maintainer` 2026-12-15, molde `aio.io` PR #29).
- Este `README.md` e a excecao declarada que satisfaz o requisito P0
  "`docs/reports/` ou excecao declarada" ate existirem reports novos
  em formato datado.
