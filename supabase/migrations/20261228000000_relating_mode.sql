-- Modo de estudo "Relacionar" (sinônimos, antônimos e pares): os decks publicados podem usá-lo.
alter table public.catalog_decks drop constraint catalog_decks_templates_check;
alter table public.catalog_decks add constraint catalog_decks_templates_check
  check (templates <@ array['recognition', 'recall', 'writing', 'speaking', 'building', 'listening', 'relating']);
