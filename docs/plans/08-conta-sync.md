# 08 — Conta e sync

Decidido com o usuário: Supabase, login por e-mail primeiro (Apple e Google depois) e a etapa
original dividida em três: esta, 08b (catálogo) e 08c (notificações).

- Cadastro/login por e-mail e "usar sem conta" com migração depois.
- Sync de progresso entre aparelhos.

## Como funciona

- O app continua offline-first. Gatilhos no SQLite (migração `007`) anotam cada linha que muda;
  o sync envia essas linhas e recebe as dos outros aparelhos. O servidor não conhece o domínio.
- Conflito: vale a edição mais recente de cada linha. Respostas de cards são só somadas.
- Ao ligar um aparelho à conta, o que a conta já tem vence, menos nos cards: vale o estudado por último.
- Um aparelho guarda os dados de uma conta só; entrar com outra pede para apagá-los.
- Tabela ou coluna nova sincronizada: ver `packages/db/src/syncedTables.ts`.

## Para ligar num ambiente

1. Aplicar `supabase/migrations/` no projeto Supabase.
2. Definir `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`apps/mobile/.env.example`).
   Sem elas o app roda como antes, sem nada sobre contas.

## Falta antes de publicar

- Recuperar senha e apagar a conta pelo app (as lojas exigem o segundo).
- Entrar com Apple e Google (credenciais nos consoles deles).
