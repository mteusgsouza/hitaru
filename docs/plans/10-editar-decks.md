# 10 — Criar e editar decks e cards

- Criar um deck do zero, editar e apagar (`SaveDeck`, `DeleteDeck`).
- Adicionar, editar, buscar e apagar cards (`SaveNote`, `DeleteNote`, `GetDeckNotes`) e "Card rápido" em Meus decks.
- Apagar registros e frases do diário (`DeleteEntry`, `DeletePhrase`).

## Como funciona

- Só nos decks do usuário (`findOwnDeck`). Um card novo entra em todos os modos que o deck usa.
- Editar mantém o progresso. Um modo que o conteúdo novo não aceita fica suspenso, não apagado: o progresso
  volta se o conteúdo voltar a servir, e um card recriado com o mesmo id perderia para a exclusão no sync.
- Apagar mantém as respostas dadas (sequência e evolução) e solta as frases do diário ligadas ao card.
- Deck publicado precisa sair do Explorar antes de ser apagado.
- Card vindo do Anki: a edição vale no app, mas a exportação leva a nota original (a tela avisa).

## Ficou fora

- Remover do aparelho um deck oficial ou da comunidade: ao adicioná-lo de novo com sync ligado, os mesmos ids
  perderiam para a exclusão. Exige rever as datas de criação dos gatilhos (migração 007).
