# 08 — Conta e sync

Decidido com o usuário: Supabase, login por e-mail primeiro (Apple e Google depois) e a etapa
original dividida em três: esta, 08b (catálogo) e 08c (notificações).

- Cadastro/login por e-mail e uso sem conta com migração depois. Desde a etapa 16, sem conta só no site e no desenvolvimento.
- Sync de progresso entre aparelhos.

## Como funciona

- O app continua offline-first. Gatilhos no SQLite (migração `007`) anotam cada linha que muda;
  o sync envia essas linhas e recebe as dos outros aparelhos. O servidor não conhece o domínio.
- Conflito: vale a edição mais recente de cada linha. Respostas de cards são só somadas.
- Ao ligar um aparelho à conta, o que a conta já tem vence, menos nos cards: vale o estudado por último.
- Um aparelho guarda os dados de uma conta só; entrar com outra pede para apagá-los.
- O cadastro termina com um código enviado por e-mail, digitado no próprio app (telas e regras em `16-acesso.md`).
- Recuperar senha: código por e-mail e senha nova, sem sair do app.
- Apagar a conta pede a senha e apaga tudo no servidor, inclusive decks publicados; o progresso fica no aparelho.
- Tabela ou coluna nova sincronizada: ver `packages/db/src/syncedTables.ts`.

## Para ligar num ambiente

1. Aplicar `supabase/migrations/` no projeto Supabase.
2. Seguir `supabase/templates/README.md`: modelos de e-mail, código de 6 dígitos, SMTP e limites. Os modelos padrão não
   servem, porque só têm o link. Projetos gratuitos novos só editam com SMTP próprio.
3. Definir `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`apps/mobile/.env.example`).
   Sem elas o app roda como antes, sem nada sobre contas.
4. Em Authentication → SMTP, usar um SMTP próprio (Resend): o do Supabase é só para testes.
5. Em Authentication → URL Configuration, pôr em Site URL o endereço do app (`https://hitaru.mateusgsouza.com.br`):
   é para lá que vai o link de confirmação do cadastro. O padrão é `http://localhost:3000`.

## Falta antes de publicar

- Entrar com Apple e Google: pronto no app, falta configurar (`13-login-social.md`).
