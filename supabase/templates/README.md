# Modelos de e-mail

Cole cada arquivo em Supabase → Authentication → Email Templates, com o assunto abaixo. Mudou o arquivo, cole de novo:
o painel não lê esta pasta.

| Modelo no painel | Arquivo | Assunto |
|---|---|---|
| Confirm signup | `confirmation.html` | Confirme seu e-mail no Hitaru |
| Reset password | `recovery.html` | Seu código para trocar a senha do Hitaru |
| Password changed (notificação, precisa ser ativada) | `password-changed.html` | Sua senha do Hitaru foi alterada |

- `{{ .ConfirmationURL }}`, `{{ .Token }}` e `{{ .Email }}` são preenchidos pelo Supabase: não traduza nem apague.
- O logo é `apps/mobile/public/email-logo.png`, servido pelo site. Só aparece depois de publicar o app com ele.
