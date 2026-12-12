# Política de Segurança

## Reportando uma vulnerabilidade

Este repositório é privado e mantido por um único owner. Para reportar uma vulnerabilidade, **não abra uma issue pública**. Contate o mantenedor pelo perfil no GitHub (<https://github.com/wfjajara>) com descrição, passos para reproduzir (sem segredos reais — use valores fictícios) e, se houver, logs ou provas de conceito.

## Versões suportadas

| Versão | Suporte |
|---|---|
| `main` (HEAD) | ✅ correções de segurança |
| releases antigas | ❌ |

## Escopo de interesse

- exposição de segredos em código/workflows/artefatos;
- quebra do isolamento loopback (API/web escutando fora de `127.0.0.1` sem decisão explícita);
- injeção ou execução remota de código via entradas não confiáveis nos endpoints `/api/*`;
- execução acidental de artefatos quarentenados (`aio-studio-bootstrap.ps1`) como vetor de adulteração do manifesto.

> Nota de design atual: o app é **local e sem autenticação por escopo**
> (binds loopback em `127.0.0.1:3001`/`:5173`, SQLite via prepared
> statements). Expor fora do loopback exige decisão de produto própria
> (auth antes de qualquer bind público — ver `docs/operations/backlog.md`).
