# Segurança — ai-business-studio

> Modelo descrevendo o comportamento atual do código (2026-12-13). Política de
> reporte de vulnerabilidade: ver `../../SECURITY.md`.

- API Fastify escuta apenas em loopback (porta 3001); sem autenticação, sem
  autorização e sem dados pessoais além dos Workspaces locais criados pelo
  próprio operador.
- O banco SQLite fica em `data/ai-business-studio.db`, gitignorado; nunca
  commitar `.env` com valores reais nem o arquivo do banco.
- Sem deploy público: o `dist/` do build não é servido por nenhum servidor
  deste repo (ver README/backlog).

## Limite conhecido

Não há modelo de ameaça definido. Qualquer exposição além do loopback
(rede, deploy, multiusuário) exige decisão de produto sobre autenticação
antes de acontecer — não inferir proteção inexistente.
