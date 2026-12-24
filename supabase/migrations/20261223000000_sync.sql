-- Cópia do progresso de cada conta. O servidor não conhece o domínio: guarda linhas do SQLite
-- do app (tabela, id, conteúdo) e decide qual versão de cada uma vale.

create table public.sync_rows (
  user_id uuid not null references auth.users (id) on delete cascade,
  table_name text not null check (length(table_name) <= 64),
  row_id text not null check (length(row_id) <= 256),
  -- null = linha apagada (fica registrada para os outros aparelhos apagarem também).
  data jsonb,
  -- Quando foi editada, em milissegundos: vale a mais recente.
  changed_at bigint not null,
  -- Ordem de chegada dentro da conta: é o cursor de quem recebe.
  seq bigint not null,
  device_id text not null check (length(device_id) <= 64),
  primary key (user_id, table_name, row_id)
);
create index sync_rows_by_seq on public.sync_rows (user_id, seq);

-- Última posição usada por conta. A trava nesta linha põe os envios em fila: sem isso, um aparelho
-- poderia ler a posição 10 antes de a 9 ser gravada e nunca mais vê-la.
create table public.sync_heads (
  user_id uuid primary key references auth.users (id) on delete cascade,
  seq bigint not null
);

alter table public.sync_rows enable row level security;
alter table public.sync_heads enable row level security;

create policy "cada um lê só o que é seu" on public.sync_rows
  for select to authenticated using (user_id = (select auth.uid()));

-- Escrita só pela função abaixo, que mantém `seq` em ordem.
revoke all on public.sync_rows, public.sync_heads from anon, authenticated;
grant select on public.sync_rows to authenticated;

create function public.push_changes(device text, changes jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  head bigint;
  total int := jsonb_array_length(changes);
  now_ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if me is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if total > 1000 then
    raise exception 'too many changes' using errcode = '22023';
  end if;

  insert into public.sync_heads as h (user_id, seq) values (me, total)
  on conflict (user_id) do update set seq = h.seq + excluded.seq
  returning h.seq - total into head;

  insert into public.sync_rows as r (user_id, table_name, row_id, data, changed_at, seq, device_id)
  select me, c.item ->> 'table', c.item ->> 'id', nullif(c.item -> 'data', 'null'::jsonb),
         -- Relógio adiantado não pode vencer para sempre.
         least((c.item ->> 'changedAt')::bigint, now_ms), head + c.position, device
  from jsonb_array_elements(changes) with ordinality as c (item, position)
  -- A versão que perde também avança `seq`: assim a vencedora volta para quem enviou a antiga.
  on conflict (user_id, table_name, row_id) do update set
    data = case when excluded.changed_at > r.changed_at then excluded.data else r.data end,
    device_id = case when excluded.changed_at > r.changed_at then excluded.device_id else r.device_id end,
    changed_at = greatest(excluded.changed_at, r.changed_at),
    seq = excluded.seq;
end;
$$;

-- O que os outros aparelhos da conta enviaram depois da posição `after`.
create function public.pull_changes(device text, after bigint, page_size int)
returns table (table_name text, row_id text, data jsonb, changed_at bigint, seq bigint)
language sql stable security invoker set search_path = '' as $$
  select r.table_name, r.row_id, r.data, r.changed_at, r.seq
  from public.sync_rows r
  where r.user_id = (select auth.uid()) and r.seq > after and r.device_id <> device
  order by r.seq
  limit least(page_size, 1000);
$$;

revoke execute on function public.push_changes(text, jsonb) from public, anon;
revoke execute on function public.pull_changes(text, bigint, int) from public, anon;
grant execute on function public.push_changes(text, jsonb) to authenticated;
grant execute on function public.pull_changes(text, bigint, int) to authenticated;
