# 14 — Conteúdo em português

- Vocabulário e kanji do N5 e do N4 a partir de listas livres, traduzidos para o português.
- Decks por tema e mais gramática, com frases originais.

## Decks

| Deck | Itens | O que mudou |
|---|---|---|
| Vocabulário N5 (`official-core-2k`) | 659 | eram 20; versão 2 |
| Kanji JLPT N5 | 82 | eram 20; versão 2 |
| Gramática N5 | 26 | novo |
| Vocabulário N4 | 569 | novo |
| Kanji JLPT N4 | 163 | novo |
| Gramática N4 | 38 | eram 10; versão 2 |
| Temas: anime e mangá, viagem, conversa, trabalho, comida, jogos, música | 24 a 30 cada | novos |

## Como funciona

- Os textos ficam em `apps/mobile/src/di/seed/data/*.json`, uma linha por item. A posição é o id da nota: só se
  acrescenta no fim, e a cada mudança a `version` do deck sobe em `catalog.ts`.
- Quem já tem um dos decks antigos vê "Atualizar deck" e mantém o progresso (etapa 12).
- Kanji novo nas listas pede `pnpm --filter @hitaru/handwriting import`, que baixa só os traços que faltam.

## Fontes

- Listas: Jonathan Waller, CC BY (`apps/mobile/src/di/seed/NOTICE.md`). O crédito fica em Perfil → Créditos.
- O JMdict ficou de fora: a licença dele (CC BY-SA) passaria para o conteúdo derivado.

## Falta

- Revisão das frases e traduções por alguém fluente em japonês.
- Frases de exemplo no vocabulário N5 e N4 (hoje só os 20 primeiros do N5 e os temas têm).
