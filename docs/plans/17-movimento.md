# 17 — Transições e animações

Objetivo: o app responder ao toque e deixar claro de onde cada tela vem, sem atrasar quem estuda.

## Regras

- **Frequência decide**: o que se repete a cada card dura até 160 ms; troca de tela, 220 ms; comemoração (rara), 300 ms.
- Só `transform` e `opacity`. Exceções: a marca do `SegmentedControl` (absoluta e sem filhos) também muda de largura, e o
  `Expandable`, de altura.
- Antes de animar, tire o que pula: aviso que chega depois entra embaixo do conteúdo, e o `Screen` guarda na web o lugar da
  barra de rolagem.
- Com "reduzir movimento" ligado no sistema, nada se desloca: fica só o esmaecer.
- Números e curvas ficam em `packages/ui/src/motion/motions.ts`; telas não definem duração própria.

## Peças (`@hitaru/ui`)

- `Reveal`: `View` que entra com um movimento (`fade`, `rise`, `pop`, `celebrate`, `forward`, `back`, `sheet`, `dive`).
- `Cascade`: itens de uma lista que sobem um depois do outro (30 ms entre eles, até o nono). Só os que acabaram de chegar se
  mexem; trocar a `key` faz a lista inteira entrar de novo, como nos filtros do Explorar.
- `Expandable`: conteúdo que abre e fecha no lugar; o que vem abaixo desliza junto, também se ele crescer depois de aberto.
- `StepTransition`: passos de um fluxo na mesma tela (acesso, onboarding); avançar vem da direita, voltar vem da esquerda.
- `PressableScale`: botões encolhem 3% ao toque. Só a face encolhe, para o clique na beirada não se perder na web.
- `dimOnPress`: linhas e áreas largas só esmaecem.
- `ProgressBar` desliza até o valor; `from` diz de onde ela parte.

## Telas (`apps/mobile/src/navigation`)

`pageMotion.ts` diz o que cada rota é; tela nova é "nível" até entrar na lista:

| Tipo | Rotas | Celular | Web e desktop |
|---|---|---|---|
| Nível | as demais | padrão do sistema | entra da direita, volta da esquerda |
| Tarefa | formulários, objetivos, publicar, denunciar | sobe | sobe; na volta, a de baixo só esmaece |
| Foco | estudo e simulado | sobe esmaecendo | cresce de 97% |
| Abas | — | esmaece no lugar | esmaece no lugar |

Na web o Stack do Expo Router não anima: só troca `display`. O `PageTransition` usa isso: ao reaparecer, a animação
CSS da tela recomeça, e o movimento de volta já foi escolhido enquanto ela estava coberta.

## A cena do mar (`packages/ui/src/brand`)

É ambiente e aparece raramente, então foge dos tempos acima; os seus ficam em `seaMotion.ts`.

- **Chegada**: a tela abre sem o sol, que nasce em 3,2 s e para no lugar. Os reflexos só surgem depois dele, um de cada
  vez, porque dependem da altura do sol (`SunGlints`). Quem volta às boas-vindas já o encontra no lugar.
- **Ondas** (`Sea`): as duas camadas correm sem parar, em sentidos opostos, um comprimento de onda por volta.
- **Entrada no app** (`DiveIn` + `SeaFlood`): o sol afunda, a água cobre a tela em 1,1 s e se desfaz sobre o app em 0,4 s.
  Vale para login, cadastro e "Continuar sem conta"; quem abre o app já dentro não vê.
- Com movimento reduzido, a cena fica parada e a entrada é direta.

## Fora

- `entering`/`exiting` da Reanimated: na web, a limpeza das animações com valores próprios pode fixar o elemento em `position: absolute`.
- Animação de saída na web, vibração (`expo-haptics`) e gráficos crescendo.
