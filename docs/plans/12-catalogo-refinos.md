# 12 — Refinos do catálogo

- Avisar, no detalhe do deck, que há versão nova no catálogo e atualizar sem perder o progresso.
- Explorar em páginas ("Mostrar mais"); antes, só os 100 primeiros decks apareciam.

## Como funciona

- `CheckDeckUpdate` compara a versão do aparelho com a do catálogo; sem conexão, não avisa nada.
- `UpdateCatalogDeck` mantém progresso, modos em uso e limites do deck. Itens novos ganham cards; itens que o autor
  tirou ficam no aparelho suspensos (etiqueta interna `hitaru:retirado`) e voltam com o progresso se ele os devolver.
- Decks do próprio usuário nunca são atualizados pelo catálogo: a versão do aparelho é a original.
- Só o que mudou é gravado, para não encher a fila do sync.

## Para publicar

Aplicar `supabase/migrations/20261227000000_catalog_pages.sql` **antes** de publicar o app: sem ele, a busca de
decks da comunidade falha e o Explorar mostra só os decks do app.
