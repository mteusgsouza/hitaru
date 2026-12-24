# 13 — Entrar com Google e Apple

- "Continuar com Google" e "Continuar com Apple" na tela de conta e no onboarding, na web, no Android e no iOS.
- Os botões só aparecem para os serviços listados em `EXPO_PUBLIC_SOCIAL_LOGIN`. Hoje a lista está vazia.

## Como funciona

- Login pelo navegador (Supabase OAuth com PKCE). Na web a página vai ao serviço e volta para `/account`; no celular
  abre uma página sobre o app, que volta por `hitaru://account`.
- Duas fases: a pessoa prova quem é e só depois o aparelho entra na conta. No meio, o app pergunta antes de apagar
  dados de outra conta que estejam no aparelho.
- Conta sem senha confirma a exclusão digitando o e-mail.
- No desktop só há e-mail: o Google recusa login dentro da janela de um app.

## Para ligar

O endereço de retorno do Supabase, pedido pelos dois serviços, é
`https://<projeto>.supabase.co/auth/v1/callback`.

### 1. Supabase (vale para os dois)

Authentication → URL Configuration → Redirect URLs: acrescentar `hitaru://account`, `https://<site>/account` e, para
desenvolver, `http://localhost:8081/account`.

### 2. Google

1. Em console.cloud.google.com, criar um projeto.
2. Google Auth Platform: nome do app, e-mail de suporte, público "Externo" e escopos `openid`, `email` e `profile`.
   Enquanto estiver em teste, só entram os e-mails da lista de testadores; publicar abre para todos.
3. Clients → Create client → **Web application** (serve também para Android e iOS, que usam o navegador). Em
   Authorized redirect URIs, o endereço de retorno acima.
4. No Supabase, Authentication → Providers → Google: ligar e colar Client ID e Client Secret.
5. `EXPO_PUBLIC_SOCIAL_LOGIN=google` no `.env.local` e no Vercel; gerar o app de novo.

### 3. Apple (exige Apple Developer Program, que é pago)

1. Em developer.apple.com, criar um App ID com "Sign in with Apple" e um **Services ID** ligado a ele, com o domínio
   `<projeto>.supabase.co` e o endereço de retorno acima.
2. Criar uma chave (Keys) com "Sign in with Apple" e guardar o `.p8` fora do repositório.
3. No Supabase, Providers → Apple: Services ID em Client IDs e o segredo gerado com a chave. **Esse segredo vence em
   até 6 meses** e precisa ser refeito.
4. `EXPO_PUBLIC_SOCIAL_LOGIN=google,apple`.

A App Store costuma exigir uma opção como a da Apple em apps que oferecem login do Google: ligar os dois juntos no iOS.

O Client Secret e a chave `.p8` ficam só no Supabase: nunca no app nem no repositório.

## Falta

- Testar com Google e Apple de verdade, e em Android/iOS (dev build nova, por causa do `expo-web-browser`).
- Trocar os botões pelos modelos com o logotipo de cada marca, antes de pedir a verificação do Google.
