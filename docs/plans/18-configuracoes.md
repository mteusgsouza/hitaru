# 18 — Configurações

Objetivo: tudo que se ajusta no app num lugar só, e o Perfil só com progresso e objetivos.

## Tela (`/settings`)

Aberta pelo botão no topo do Perfil, como no mock. Cada ajuste vale na hora, sem "Salvar".

| Seção | O que tem |
|---|---|
| Conta | quem está conectado e a última sincronização; abre `/account` (some em build sem servidor) |
| Tema | do sistema, claro ou escuro |
| Metas | imersão por semana; Objetivos abre `/goals` |
| Estudo | cards novos por dia |
| Desafios | ligar, nível e quantos por semana |
| Lembretes | treinos (só se houver algum) e, no celular, sequência e desafio da semana |
| Sobre | créditos, versão e, em desenvolvimento, a vitrine de componentes |

## Regras

- Diário, Desafios e Agenda continuam com os seus ajustes no contexto, com os **mesmos componentes**
  (`WeeklyGoalPicker`, `ChallengeSettings`, `RemindersSection`): mudar num lugar muda no outro.
- O tema é do aparelho, não da conta (`theme/themePreference.ts` sobre `di/deviceStorage`), e é lido antes de o banco abrir.
- Cards novos por dia é um número só, para todos os decks, inclusive os que entrarem depois. É da conta e vai para os
  outros aparelhos (`StudySettings`, tabela `study_settings`, migração 011). Aceita de 1 a 100, com 10 de padrão.
  Contar por modo ou no deck inteiro continua sendo escolha de cada deck, na tela dele.
- A coluna `decks.new_per_day` ficou só por ser obrigatória e lida por versões antigas do app.
- As seções não surgem depois empurrando as outras: a Conta ocupa o lugar dela enquanto carrega.
- Um ajuste sem efeito não aparece: sem treinos não há lembrete deles; com os desafios desligados, não há aviso.
- Ajuste novo entra numa seção existente; tela à parte só para formulário longo.

## Fora

- Limite de cards novos diferente em cada deck e limite de revisões por dia (200, fixo).
- Nome e foto do perfil, que o app ainda não tem.
