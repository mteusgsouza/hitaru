-- Catálogo: decks da comunidade (e oficiais que não vêm no app), denúncias e moderação.
-- Ninguém acessa as tabelas direto: o app só chama as funções daqui.
-- Erros próprios: HT001 removido, HT002 nome indisponível, HT003 conteúdo inválido, HT004 limite.

-- O nome público de quem publica. O e-mail nunca sai de auth.users.
create table public.catalog_authors (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (length(name) between 2 and 40 and name = btrim(name))
);
create unique index catalog_authors_by_name on public.catalog_authors (lower(name));

create table public.catalog_decks (
  id text primary key check (length(id) between 1 and 64),
  -- null = oficial.
  owner_id uuid references public.catalog_authors (user_id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 120),
  description text not null check (length(description) <= 1000),
  category text not null check (category in ('kana', 'kanji', 'vocabulary', 'grammar', 'other')),
  tags text[] not null default '{}',
  templates text[] not null
    check (templates <@ array['recognition', 'recall', 'writing', 'speaking', 'building']),
  notes jsonb not null,
  note_count int not null,
  version int not null default 1,
  -- withdrawn = o autor tirou; removed = a moderação tirou (o autor não consegue voltar).
  status text not null default 'public' check (status in ('public', 'withdrawn', 'removed')),
  removed_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Os ids dos decks que vêm no app são reservados.
  check (owner_id is null or id not like 'official-%')
);
create index catalog_decks_public on public.catalog_decks (updated_at desc) where status = 'public';
create index catalog_decks_by_owner on public.catalog_decks (owner_id);

create table public.deck_reports (
  deck_id text not null references public.catalog_decks (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (reason in ('copyright', 'offensive', 'incorrect', 'spam')),
  details text not null check (length(details) <= 1000),
  deck_version int not null,
  created_at timestamptz not null default now(),
  -- Preenchido pela moderação; uma denúncia nova da mesma pessoa reabre.
  handled_at timestamptz,
  primary key (deck_id, reporter_id)
);

alter table public.catalog_authors enable row level security;
alter table public.catalog_decks enable row level security;
alter table public.deck_reports enable row level security;
revoke all on public.catalog_authors, public.catalog_decks, public.deck_reports from anon, authenticated;

create function public.search_catalog(search_text text, only_category text, only_tag text, only_official boolean)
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
  order by d.owner_id is null desc, d.updated_at desc
  limit 100;
$$;

create function public.get_catalog_deck(deck text)
returns table (
  id text, owner_id uuid, author_name text, title text, description text, category text, tags text[],
  version int, templates text[], notes jsonb, created_at timestamptz, updated_at timestamptz
)
language sql stable security definer set search_path = '' as $$
  select d.id, d.owner_id, a.name, d.title, d.description, d.category, d.tags,
         d.version, d.templates, d.notes, d.created_at, d.updated_at
  from public.catalog_decks d
  left join public.catalog_authors a on a.user_id = d.owner_id
  where d.id = deck and d.status = 'public';
$$;

-- Refaz as notas só com os campos conhecidos: quem baixar recebe exatamente este formato.
create function public.clean_catalog_notes(notes jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare
  cleaned jsonb;
begin
  if jsonb_typeof(notes) is distinct from 'array' or jsonb_array_length(notes) not between 1 and 5000
     or octet_length(notes::text) > 4000000 then
    raise exception 'invalid notes' using errcode = 'HT003';
  end if;
  if exists (
    select 1 from jsonb_array_elements(notes) n
    where jsonb_typeof(n) <> 'object'
       or jsonb_typeof(n -> 'id') is distinct from 'string' or length(n ->> 'id') not between 1 and 128
       or jsonb_typeof(n -> 'expression') is distinct from 'string' or length(n ->> 'expression') not between 1 and 500
       or jsonb_typeof(n -> 'reading') is distinct from 'string' or length(n ->> 'reading') > 500
       or jsonb_typeof(n -> 'meaning') is distinct from 'string' or length(n ->> 'meaning') > 2000
       or jsonb_typeof(n -> 'extra') is distinct from 'object'
       or jsonb_typeof(n -> 'tags') is distinct from 'array'
       or jsonb_path_exists(n, 'strict $.extra.* ? (@.type() != "string")', '{}', true)
       or jsonb_path_exists(n, 'strict $.tags[*] ? (@.type() != "string")', '{}', true)
  ) then
    raise exception 'invalid note' using errcode = 'HT003';
  end if;
  select jsonb_agg(jsonb_build_object(
           'id', n -> 'id', 'expression', n -> 'expression', 'reading', n -> 'reading',
           'meaning', n -> 'meaning', 'extra', n -> 'extra', 'tags', n -> 'tags') order by position)
    into cleaned
  from jsonb_array_elements(notes) with ordinality as t (n, position);
  if (select count(distinct n ->> 'id') from jsonb_array_elements(cleaned) n) <> jsonb_array_length(cleaned) then
    raise exception 'repeated note' using errcode = 'HT003';
  end if;
  return cleaned;
end;
$$;

create function public.save_catalog_author(me uuid, author text) returns void
language plpgsql set search_path = '' as $$
declare
  clean text := btrim(author);
begin
  -- Ninguém se passa pelo app nem expõe um e-mail sem querer.
  if clean is null or length(clean) not between 2 and 40 or clean ilike '%hitaru%' or clean like '%@%' then
    raise exception 'invalid author' using errcode = 'HT002';
  end if;
  insert into public.catalog_authors as a (user_id, name) values (me, clean)
  on conflict (user_id) do update set name = excluded.name;
exception when unique_violation then
  raise exception 'author name taken' using errcode = 'HT002';
end;
$$;

create function public.publish_deck(pkg jsonb, author text) returns table (version int)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  me uuid := auth.uid();
  content jsonb;
  known public.catalog_decks;
begin
  if me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  -- Uma publicação por vez para cada conta: o limite abaixo não pode ser furado em paralelo.
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));

  select * into known from public.catalog_decks d where d.id = pkg ->> 'id' for update;
  if known.id is not null and known.owner_id is distinct from me then
    raise exception 'not the owner' using errcode = 'HT003';
  end if;
  if known.status = 'removed' then
    raise exception 'removed by moderation' using errcode = 'HT001';
  end if;
  if known.id is null and (select count(*) from public.catalog_decks d where d.owner_id = me) >= 100 then
    raise exception 'too many decks' using errcode = 'HT004';
  end if;

  content := public.clean_catalog_notes(pkg -> 'notes');
  perform public.save_catalog_author(me, author);

  return query
  insert into public.catalog_decks as d
    (id, owner_id, title, description, category, tags, templates, notes, note_count)
  values (
    pkg ->> 'id', me, btrim(pkg ->> 'title'), btrim(pkg ->> 'description'), pkg ->> 'category',
    array(select left(t, 40) from jsonb_array_elements_text(pkg -> 'tags') t limit 20),
    array(select jsonb_array_elements_text(pkg -> 'templates')),
    content, jsonb_array_length(content)
  )
  on conflict (id) do update set
    title = excluded.title, description = excluded.description, category = excluded.category, tags = excluded.tags,
    templates = excluded.templates, notes = excluded.notes, note_count = excluded.note_count,
    version = d.version + 1, status = 'public', updated_at = now()
  returning d.version;
exception when check_violation or not_null_violation or invalid_parameter_value then
  raise exception 'invalid deck' using errcode = 'HT003';
end;
$$;

create function public.withdraw_deck(deck text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  update public.catalog_decks d set status = 'withdrawn', updated_at = now()
  where d.id = deck and d.owner_id = auth.uid() and d.status = 'public';
end;
$$;

create function public.report_deck(deck text, reason text, details text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
begin
  if auth.uid() is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  insert into public.deck_reports as r (deck_id, reporter_id, reason, details, deck_version)
  select d.id, auth.uid(), reason, details, d.version
  from public.catalog_decks d
  where d.id = deck and d.status = 'public' and d.owner_id is distinct from auth.uid()
  on conflict on constraint deck_reports_pkey do update set
    reason = excluded.reason, details = excluded.details, deck_version = excluded.deck_version,
    created_at = now(), handled_at = null;
end;
$$;

create function public.my_author_name() returns table (name text)
language sql stable security definer set search_path = '' as $$
  select a.name from public.catalog_authors a where a.user_id = auth.uid();
$$;

-- Moderação, só pelo painel do Supabase (SQL Editor):
--   select * from public.open_deck_reports;
--   select public.take_down_deck('id do deck', 'motivo');
--   select public.dismiss_deck_reports('id do deck');
create view public.open_deck_reports with (security_invoker = true) as
  select r.deck_id, d.title, a.name as author, d.status, r.reason, r.details, r.deck_version, r.created_at
  from public.deck_reports r
  join public.catalog_decks d on d.id = r.deck_id
  left join public.catalog_authors a on a.user_id = d.owner_id
  where r.handled_at is null
  order by r.created_at;

create function public.dismiss_deck_reports(deck text) returns void
language sql set search_path = '' as $$
  update public.deck_reports set handled_at = now() where deck_id = deck and handled_at is null;
$$;

create function public.take_down_deck(deck text, reason text) returns void
language sql set search_path = '' as $$
  update public.catalog_decks set status = 'removed', removed_reason = reason, updated_at = now() where id = deck;
  select public.dismiss_deck_reports(deck);
$$;

-- O Supabase libera tudo que é criado em `public`: fecha e abre só o que o app usa.
revoke all on public.open_deck_reports from public, anon, authenticated;
revoke execute on function
  public.search_catalog(text, text, text, boolean), public.get_catalog_deck(text), public.clean_catalog_notes(jsonb),
  public.save_catalog_author(uuid, text), public.publish_deck(jsonb, text), public.withdraw_deck(text),
  public.report_deck(text, text, text), public.my_author_name(), public.dismiss_deck_reports(text),
  public.take_down_deck(text, text)
from public, anon, authenticated;
-- Explorar não exige conta.
grant execute on function public.search_catalog(text, text, text, boolean), public.get_catalog_deck(text)
  to anon, authenticated;
grant execute on function
  public.publish_deck(jsonb, text), public.withdraw_deck(text), public.report_deck(text, text, text), public.my_author_name()
  to authenticated;
