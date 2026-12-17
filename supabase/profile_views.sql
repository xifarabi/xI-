-- Profile views
create table if not exists public.goyame_profile_views (
  viewer uuid not null, viewed uuid not null,
  last_at timestamptz not null default now(), cnt int not null default 1,
  primary key (viewer, viewed)
);
create index if not exists goyame_profile_views_viewed_idx on public.goyame_profile_views (viewed, last_at desc);
alter table public.goyame_profile_views enable row level security;

create or replace function public.goyame_profile_view(p_peer_no text)
returns void language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare me uuid := auth.uid(); peer uuid;
begin
  if me is null then return; end if;
  select user_id into peer from public.profiles where user_no = btrim(p_peer_no);
  if peer is null or peer = me then return; end if;
  insert into public.goyame_profile_views (viewer, viewed) values (me, peer)
  on conflict (viewer, viewed) do update
    set cnt = case when public.goyame_profile_views.last_at < now() - interval '1 minute' then public.goyame_profile_views.cnt + 1 else public.goyame_profile_views.cnt end,
        last_at = now();
end $$;

create or replace function public.goyame_profile_viewers()
returns table (user_no text, name text, avatar text, last_at timestamptz, cnt integer)
language sql stable security definer set search_path = pg_catalog, public, auth as $$
  select p.user_no, c.name, c.avatar, v.last_at, v.cnt
  from public.goyame_profile_views v
  join public.profiles p on p.user_id = v.viewer
  cross join lateral public.ac_card(v.viewer) c
  where auth.uid() is not null and v.viewed = auth.uid()
  order by v.last_at desc limit 100
$$;

do $$ declare f text; begin
  foreach f in array array['goyame_profile_view(text)','goyame_profile_viewers()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
