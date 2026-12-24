# 08c — Notificações

- Notificações reais (`expo-notifications`) para os lembretes de treino e o desafio da semana.
- Os treinos já sincronizam entre aparelhos: reagendar os lembretes quando chegarem mudanças.

## Como funciona

- Notificações locais, sem servidor. `RefreshReminders` recalcula todos os avisos do estado atual e o agendador troca
  só o que mudou: ao abrir ou sair do app, ao salvar um treino e quando o sync traz mudanças.
- No máximo 60 avisos pendentes (o iOS aceita 64), os mais próximos primeiro. Sem abrir o app, eles acabam:
  14 treinos por plano, 3 semanas de desafio e um aviso de sequência.
- Um aparelho só sabe do estudo feito em outro quando o app é aberto: até lá pode avisar à toa.
- Os interruptores de sequência e desafio valem só no aparelho (`device_reminders`, não sincronizada).
- O Android pode atrasar alguns minutos: o alarme exato exigiria uma permissão a mais.

## Falta

- Ver em Android e iOS: permissão, chegada com o app fechado, toque no aviso e ícone.
