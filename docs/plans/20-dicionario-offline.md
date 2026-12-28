# 20 — Dicionário offline em português

Objetivo: achar a grande maioria das palavras comuns em português, sem internet, com os dados do JMdict.

## A fonte: JMdict (EDRDG)

Conferido no site oficial em 27/12/2026:

- **Licença:** Creative Commons BY-SA 4.0. Uso comercial liberado, sem contrato. A tradução é obra derivada: fica sob a
  mesma licença, e não podemos reivindicar direitos sobre o material.
- **Crédito:** em app, numa tela aberta por menu ("Sobre", "Créditos"); não basta na abertura. Em site com dicionário, em
  cada tela que mostra as palavras; quando há mistura com outras fontes, basta um crédito geral.
- **Atualização:** obrigatória. Quem usa os dados precisa de um procedimento para atualizá-los com regularidade; para sites, o
  exemplo é uma vez por mês. O arquivo oficial é refeito todo dia.
- **Português:** não existe. Os idiomas são inglês, alemão, russo, húngaro, espanhol, holandês, sueco, francês e esloveno. As
  outras línguas têm direitos próprios, à parte: usamos só o inglês.

Arquivo: `JMdict_e.gz` (só inglês, 10,2 MB), de `https://www.edrdg.org/pub/Nihongo/`.

## Decisões

- **Recorte:** as palavras marcadas como comuns no JMdict (`news1`, `ichi1`, `spec1`, `spec2`, `gai1`). As demais continuam
  vindo do Jisho, pela internet.
- **Onde fica:** pacote próprio, `packages/jmdict`, com dados, script e `NOTICE.md`, separado do conteúdo original do Hitaru.
- **Quando carrega:** só na primeira busca, com `import()`. Na web vira um arquivo à parte, fora do pacote inicial; em
  Android, iOS e desktop vem dentro do app.
- **Ordem das fontes:** decks oficiais e `dictionary-words.json`, depois JMdict, depois Jisho. O preenchimento de cards segue
  a mesma ordem, sem o Jisho.
- **Repositório:** só o recorte traduzido e o script. O arquivo original nunca entra no git.
- **Atualizar:** o script baixa a versão do dia, mantém a tradução do que não mudou e lista só as palavras novas ou com o
  sentido em inglês alterado.

## Tradução

Feita por IA, do inglês para o português do Brasil, com a palavra, a leitura e a classe à vista para escolher o sentido.
Antes de traduzir tudo, um lote pequeno mede qualidade, tempo e custo, e o usuário aprova a amostra e a estimativa.
Nenhum serviço pago nem chave de API sem aprovação.

**Não foi revisada por alguém fluente em japonês.**

As regras usadas estão em `packages/jmdict/TRANSLATION.md`. Foram 22.685 palavras, na assinatura do Claude, sem chave de
API. Das 2.180 que o app já tinha, 2.038 (93%) saíram com um sentido escrito igual; nas diferenças vistas, quase todas eram
de redação. O significado que já existia também foi escrito por IA: isso mede coerência, não acerto.

## Passos

1. Baixar o `JMdict_e.gz` (com o ok do usuário) e gerar o recorte.
2. Traduzir o lote de teste, medir e mostrar a amostra e a estimativa. Esperar o ok.
3. Traduzir o recorte e conferir a integridade dos dados.
4. Adaptador, junção das fontes e carregamento sob demanda.
5. Medir: palavras de uso médio que não serviram para montar os dados, tempo por busca e tamanho baixado no site.
6. Conferir na web (largura normal e 375×812), com e sem internet.
7. Créditos, `NOTICE.md`, README e `STATUS.md`.

## Resultado (27/12/2026)

Medido com o código do app no computador, com palavras escolhidas sem olhar os dados. "Achar" é ter um resultado com um
sentido escrito exatamente igual à busca:

| | Antes, sem internet | Agora, sem internet |
|---|---|---|
| 628 palavras de uso médio | 479 (76,3%) | 618 (98,4%) |
| 40 formas conjugadas ou no plural | 40 | 40 |
| Tempo por busca (mediana; pior caso) | menos de 1 ms | cerca de 3 ms; 13 ms |

- Não achadas: azeite, coceira, encanador, mariposa, muleta, nublado, peneira, rugas, surdo e susto. Algumas ainda trazem a
  palavra certa por aproximação ("rugas" mostra しわ, "susto" mostra びっくりする); com internet, o Jisho completa.
- A primeira busca monta o índice: cerca de 0,2 s no computador. Num celular modesto será mais, ainda não medido.
- Site: arquivo separado de 0,6 MB comprimido, baixado só na primeira busca. O pacote inicial cresceu 3,6 KB (0,4%).
- Site sem internet: funciona depois que o arquivo foi baixado naquela visita. Sem ele, a busca usa as palavras do app e tenta
  de novo na próxima, sem recarregar a página.
- Android: o pacote é gerado com os dados dentro. Falta ver no aparelho.
- A palavra que é o primeiro nome de um sentido vem antes das que só a citam: "banco" mostra 銀行 antes de 椅子.
- Texto com acento do português não é lido como japonês: "ímã" não traz mais 今 (いま).

**Falta:** revisão por alguém fluente em japonês, ver em Android/iOS e no desktop compilado, e refazer os dados todo mês
(passo a passo em `packages/jmdict/NOTICE.md`).

## Fora

- As palavras que o JMdict não marca como comuns.
- Tradução dos exemplos e das observações de uso.
