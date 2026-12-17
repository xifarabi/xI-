-- Run once in Supabase → SQL Editor: online / last active
create table if not exists public.goyame_presence (
  user_no   text primary key,
  last_seen timestamptz not null default now()
);
alter table public.goyame_presence enable row level security;  -- no policies: only the functions below can touch it

create or replace function public.goyame_ping()
returns void language plpgsql security definer set search_path = public as $$
declare n text;
begin
  if auth.uid() is null then return; end if;
  n := public.goyame_my_profile()::text;
  if n is null or n = '' then return; end if;
  insert into public.goyame_presence (user_no, last_seen) values (n, now())
  on conflict (user_no) do update set last_seen = now();
end $$;

-- seconds since each person was last active (the phone's clock is never used)
create or replace function public.goyame_last_seen(p_nos text[])
returns table (user_no text, ago integer) language sql stable security definer set search_path = public as $$
  select p.user_no, greatest(0, extract(epoch from (now() - p.last_seen))::integer)
  from public.goyame_presence p
  where auth.uid() is not null and p.user_no = any (p_nos[1:60]);
$$;

revoke all on function public.goyame_ping() from public, anon;
revoke all on function public.goyame_last_seen(text[]) from public, anon;
grant execute on function public.goyame_ping() to authenticated;
grant execute on function public.goyame_last_seen(text[]) to authenticated;
