# 08b — Catálogo remoto

- Catálogo remoto (`CatalogGateway` real, no Supabase) no lugar do seed em memória.
- Publicar decks (`PublishDeck`), com o autor da conta.
- Denúncia/takedown de decks da comunidade.

## Como funciona

- Os decks oficiais vêm no app (`BundledCatalog`), para funcionar offline e sem conta; o servidor
  acrescenta os da comunidade (`LayeredCatalog`). Um oficial novo pode ser criado no servidor com
  `owner_id` nulo; se o id já vem no app, vale o do app.
- Explorar e adicionar não exigem conta; publicar e denunciar, sim.
- Frases do diário (etiqueta `imersão`) e cards vindos do Anki nunca são publicados (`publishable.ts`).
- O autor escolhe um nome público, único; o e-mail não sai do servidor.
- O id de cada nota baixada leva o do deck na frente: um deck não substitui notas de outro.
- As tabelas são fechadas: o app só chama as funções de `20261224000000_catalog.sql`, que validam o conteúdo.

## Moderação (SQL Editor do Supabase)

```sql
select * from public.open_deck_reports;
select public.take_down_deck('id do deck', 'motivo');  -- o autor não consegue republicar
select public.dismiss_deck_reports('id do deck');
```

Não há aviso automático de denúncia nova: é preciso consultar a lista.

## Ficou fora

- Criar e editar cards no app: sem isso, só dá para publicar cópias de decks do catálogo.
- Levar a versão nova de um deck a quem já o adicionou.
- Paginação (a busca traz até 100 decks), notas e ordenação por popularidade.
