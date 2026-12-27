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

## Variações e mais temas (24/12/2026)

36 decks novos, todos com conteúdo original, e 51 no total. Ficam em `variations.ts` e `themes.ts`.

| Grupo | Decks |
|---|---|
| Kana | hiragana e katakana fora de ordem, com ゛ e ゜, combinados, parecidos, primeiras palavras em cada escrita |
| Kanji | por partes, parecidos |
| Vocabulário | perguntas, horas e datas, contadores, opostos, verbos em pares, keigo, katakana que engana, palavras do português, expressões com o corpo, provérbios |
| Gramática | forma て, negativo e passado, adjetivos; frases para montar: N4, viagem e entre amigos |
| Temas | onomatopeias, internet, konbini e lojas, casa, família, sentimentos, saúde, natureza, placas, festas, lendas |

- Só "Frases do dia a dia N4" tem a etiqueta do nível e entra no simulado.
- Vocabulário N5 e N4 vêm de listas em ordem alfabética: os itens agora são apresentados espalhados (`spreadAfter`),
  sem mudar os ids. Quem já tinha o deck mantém a ordem antiga dos cards novos.

## Sinônimos, opostos e pares (27/12/2026)

5 decks novos do modo Relacionar (etapa 19), 56 no total. Ficam em `relations.ts`; `relation-words.json` guarda a leitura e
o significado das palavras que não estão nos outros decks.

| Deck | Itens |
|---|---|
| Sinônimos N5 / N4 | 44 / 52 |
| Antônimos N5 / N4 | 52 / 42 |
| Palavras que andam juntas | 50 |

## Revisão dos decks (27/12/2026)

Os 56 decks relidos por inteiro. As leituras de 2.288 palavras e frases foram conferidas com o analisador de japonês do
Windows, e as dos 277 kanji, com o KANJIDIC; dúvidas de sentido, no Jisho. Nenhuma leitura de palavra estava errada. Corrigido:

- 一月 (ひとつき) virou ひと月 no N5: escrito em kanji, lê-se いちがつ, janeiro.
- 好 por partes: a leitura é すく, não すき.
- Sentidos: トレーナー também é treinador, バイキング também é viking, 遠慮 não é "reserva" (isso é 予約) e 苦手 ficou mais claro.
- Traduções de 予算 (trabalho) e 〜し (gramática N4), e uma alternativa de 仕事を辞める que também serviria.

## Como funciona

- Os textos ficam em `apps/mobile/src/di/seed/data/*.json`, uma linha por item. A posição é o id da nota: só se
  acrescenta no fim, e a cada mudança a `version` do deck sobe em `course.ts`,
  `variations.ts`, `themes.ts` ou `relations.ts`.
- Nos decks de gramática, cada linha termina com a lacuna e as alternativas do simulado, a certa primeiro. Mudar só isso
  não pede outra `version`.
- Quem já tem um dos decks antigos vê "Atualizar deck" e mantém o progresso (etapa 12).
- Kanji novo nas listas pede `pnpm --filter @hitaru/handwriting run import`, que baixa só os traços que faltam.

## Fontes

- Listas: Jonathan Waller, CC BY (`apps/mobile/src/di/seed/NOTICE.md`). O crédito fica em Perfil → Créditos.
- O JMdict ficou de fora: a licença dele (CC BY-SA) passaria para o conteúdo derivado.

## Falta

- Revisão das frases e traduções por alguém fluente em japonês.
- Frases de exemplo no vocabulário N5 e N4 (hoje só os 20 primeiros do N5 e os temas têm).
