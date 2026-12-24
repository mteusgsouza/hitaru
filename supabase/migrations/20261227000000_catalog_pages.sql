-- Explorar em páginas e saber se um deck já adicionado tem versão nova.
-- `search_catalog` continua existindo para as versões do app que ainda a usam.
create function public.search_catalog_page(
  search_text text, only_category text, only_tag text, only_official boolean, skip int, page_size int
)
returns table (
  id text, title text, description text, category text, official boolean, author_name text, card_count int, version int
)
language sql stable security definer set search_path = '' as $$
  select d.id, d.title, d.description, d.category, d.owner_id is null, a.name, d.note_count, d.version
  from public.catalog_decks d
  left join public.catalog_authors a on a.user_id = d.owner_id
  where d.status = 'public'
    and (only_category is null or d.category = only_category)
    and (only_tag is null or only_tag = any (d.tags))
    and (not coalesce(only_official, false) or d.owner_id is null)
    and position(
      lower(btrim(coalesce(search_text, '')))
      in lower(concat_ws(' ', d.title, d.description, array_to_string(d.tags, ' '), a.name))
    ) > 0
  order by d.owner_id is null desc, d.updated_at desc, d.id
  offset greatest(coalesce(skip, 0), 0)
  limit least(greatest(coalesce(page_size, 1), 1), 100);
$$;

create function public.catalog_deck_version(deck text) returns table (version int)
language sql stable security definer set search_path = '' as $$
  select d.version from public.catalog_decks d where d.id = deck and d.status = 'public';
$$;

revoke execute on function
  public.search_catalog_page(text, text, text, boolean, int, int), public.catalog_deck_version(text)
from public, anon, authenticated;
grant execute on function
  public.search_catalog_page(text, text, text, boolean, int, int), public.catalog_deck_version(text)
to anon, authenticated;
