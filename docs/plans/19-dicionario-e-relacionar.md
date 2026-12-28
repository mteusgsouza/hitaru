# 19 — Relacionar e Dicionário

Objetivo: ampliar o vocabulário ligando palavras entre si, e procurar qualquer palavra sem sair do app.

## Modo Relacionar (`relating`)

Aparece uma palavra e a pessoa escolhe, entre as opções, as que têm relação com ela. Há três tipos de card:

| Relação | Pergunta | Exemplo |
|---|---|---|
| `synonym` | qual tem o mesmo sentido | 美しい → きれい |
| `antonym` | qual é o oposto | 早い → 遅い |
| `pair` | qual completa | 傘を＿＿ → さす |

- É um modo como os outros: repetição espaçada e métricas próprias.
- Nota: acertou tudo = bom; só faltou alguma = difícil; escolheu uma errada = de novo.
- A tela diz quantas escolher. Os significados e a dica de uso só aparecem depois da correção.
- O conteúdo fica nos campos extras da nota (`RELATION_FIELDS`, em `core/exercises/relatedWords.ts`) e vai e volta no `.apkg`.
- O simulado do JLPT ganhou até 3 perguntas de sinônimo, tiradas dos decks do nível.
- Decks em `di/seed/relations.ts`: Sinônimos e Antônimos N5 e N4 e "Palavras que andam juntas" (240 cards, conteúdo original).

## Perguntas do simulado

Revistas junto com os sinônimos, porque algumas soavam estranhas:

- Gramática é sempre uma lacuna dentro de uma frase, como na prova, com a tradução de apoio. Antes o padrão aparecia solto
  ("〜ばかり: o que significa?"). As 64 lacunas e as alternativas ficam em `grammar-n5.json` e `grammar-n4.json`.
- As alternativas erradas (`core/jlpt/wrongOptions.ts`) são do mesmo tipo da certa e, nas leituras, têm o mesmo final e
  tamanho parecido. Fica de fora o que também estaria certo: sentido em comum, mesmo som na audição, outra leitura da
  mesma palavra ou a mesma frase com outro final.
- O contador do topo tem largura fixa, para a barra de progresso não se mexer a cada segundo.

## Dicionário (`/dictionary`)

Aberto por um atalho em Hoje. Aceita japonês, letras latinas e português.

1. **No aparelho:** as palavras dos decks oficiais, em português, com exemplo e sinônimos (`BundledDictionary`), e mais 1362
   comuns que não estão em nenhum deck (`di/seed/data/dictionary-words.json`, conteúdo original). Funciona sem internet e
   também preenche a leitura e o significado ao criar um card.
2. **Pela internet:** o Jisho completa com mais palavras e sentidos em inglês (`packages/jisho`, porta `OnlineDictionary`).
   Uma busca em português vai para ele como a palavra japonesa. Sem resposta, a tela avisa e fica com as do aparelho.

- A lista entra em cascata a cada busca, com os cards fechados; o que vem da internet entra no fim, sem empurrar o que já
  se lê. Só uma palavra única já vem aberta.
- O Jisho não entende português: uma palavra que o app não conhece em português não é achada. Para ensinar outra, basta uma
  linha em `dictionary-words.json`: `[palavra, leitura, significado]`.
- O que vem do Jisho aparece em português quando o app conhece a palavra.
- Verbo conjugado, plural, feminino e diminutivo em português valem como a forma de dicionário ("comprei" → comprar,
  "viagens" → viagem): `core/dictionary/portuguese.ts` dá os palpites, e só vale o que for sentido de alguma palavra.
- Sem resultado, a tela sugere até 5 palavras que começam igual em português ("cerveija" → cerveja), no lugar do
  "Nada encontrado".
- Só o que a pessoa escreve na busca vai para o Jisho. Frases do diário e cards nunca são enviados sozinhos.
- O Jisho não aceita pedidos vindos do navegador: no site eles passam por `apps/mobile/api/jisho.ts`, uma função da Vercel que
  guarda cada resposta por um dia. O desktop usa a função do site; Android e iOS falam direto com o Jisho. No
  desenvolvimento, quem faz esse papel é o `metro.config.js`.
- O Jisho recusa (403) pedidos que chegam como "node", o nome padrão do servidor. Por isso a função se identifica como
  `dictionary-app/1.0`; sem isso, a busca pela internet nunca funcionaria no site e no desktop.
- A API do Jisho é aberta, mas sem documentação nem garantia: pode mudar. Trocar de fonte é trocar o adaptador.
- Crédito ao JMdict no fim da busca e em Créditos: a licença dele pede.

## Fora

- Dicionário completo no aparelho, com sentidos em português (as palavras comuns vieram na etapa 20). O caminho é o JMdict (EDRDG, CC BY-SA 4.0), e não copiar o
  Jisho, que usa os dados dele. A versão traduzida teria de ficar sob a mesma licença, separada do resto do conteúdo, e
  ser atualizada de tempos em tempos. Só as palavras comuns ocupam cerca de 1,4 MB comprimidas; tudo, cerca de 11,6 MB.
- Criar cards de Relacionar pelo formulário: hoje eles vêm dos decks oficiais.
- Busca por partes do kanji e por desenho.
