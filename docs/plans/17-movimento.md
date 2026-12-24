# 17 — Transições e animações

Objetivo: o app responder ao toque e deixar claro de onde cada tela vem, sem atrasar quem estuda.

## Regras

- **Frequência decide**: o que se repete a cada card dura até 160 ms; troca de tela, 220 ms; comemoração (rara), 300 ms.
- Só `transform` e `opacity`. Exceção: a marca do `SegmentedControl` (absoluta e sem filhos) também muda de largura.
- Com "reduzir movimento" ligado no sistema, nada se desloca: fica só o esmaecer.
- Números e curvas ficam em `packages/ui/src/motion/motions.ts`; telas não definem duração própria.

## Peças (`@hitaru/ui`)

- `Reveal`: `View` que entra com um movimento (`fade`, `rise`, `pop`, `celebrate`, `forward`, `back`, `sheet`, `dive`).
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

## Fora

- `entering`/`exiting` da Reanimated: na web, a limpeza das animações com valores próprios pode fixar o elemento em `position: absolute`.
- Animação de saída na web, vibração (`expo-haptics`) e gráficos crescendo.
