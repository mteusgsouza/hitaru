# E-mails do Hitaru

O painel do Supabase não lê esta pasta: mudou um arquivo, cole de novo.

## Modelos

Em Authentication → Email Templates, cole cada arquivo com o assunto abaixo:

| Modelo no painel | Arquivo | Assunto |
|---|---|---|
| Confirm signup | `confirmation.html` | Seu código do Hitaru |
| Reset password | `recovery.html` | Seu código para trocar a senha do Hitaru |
| Password changed (notificação, precisa ser ativada) | `password-changed.html` | Sua senha do Hitaru foi alterada |

- `{{ .Token }}` (o código) e `{{ .Email }}` são preenchidos pelo Supabase: não traduza nem apague.
- O logo é `apps/mobile/public/email-logo.png`, servido pelo site.

**Cole o de confirmação junto com a publicação do app da etapa 16.** O app antigo espera um link; o novo, um código.

## Configuração

1. **Authentication → Providers → Email:** "Confirm email" ligado e "Email OTP length" em **6**. O app só aceita 6 dígitos.
2. **Authentication → SMTP:** SMTP próprio, com "Sender name" **Hitaru** e um endereço do domínio do app, nunca pessoal.
3. **Authentication → Rate Limits:** aumente os e-mails por hora. Sem o código ninguém entra no app.
4. **DNS do domínio:** SPF, DKIM e DMARC do serviço de e-mail. Sem eles a mensagem cai em spam ou aparece como suspeita.

## Teste

Crie uma conta com um Gmail e confira: remetente "Hitaru", texto em português, logo, código de 6 dígitos e caixa de entrada
(não spam). Depois peça "Esqueci a senha".
