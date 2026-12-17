-- Run once in Supabase → SQL Editor: delete a chat (for me / for everyone)
create table if not exists public.goyame_chat_clears (
  owner_no   text not null,
  peer_no    text not null,
  cleared_at timestamptz not null default now(),
  primary key (owner_no, peer_no)
);
alter table public.goyame_chat_clears enable row level security;  -- no policies: only the functions below can touch it

-- p_both = false → delete for me only; true → delete for me AND the other person
create or replace function public.goyame_chat_clear(p_peer_no text, p_both boolean default false)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare n text; t timestamptz := now();
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  n := public.goyame_my_profile()::text;
  if n is null or n = '' or p_peer_no is null or p_peer_no = '' then raise exception 'bad request'; end if;
  insert into public.goyame_chat_clears (owner_no, peer_no, cleared_at) values (n, p_peer_no, t)
  on conflict (owner_no, peer_no) do update set cleared_at = excluded.cleared_at;
  if p_both then
    insert into public.goyame_chat_clears (owner_no, peer_no, cleared_at) values (p_peer_no, n, t)
    on conflict (owner_no, peer_no) do update set cleared_at = excluded.cleared_at;
  end if;
  return t;
end $$;

create or replace function public.goyame_chat_clears_get()
returns table (peer_no text, cleared_at timestamptz) language sql stable security definer set search_path = public as $$
  select c.peer_no, c.cleared_at from public.goyame_chat_clears c
  where auth.uid() is not null and c.owner_no = public.goyame_my_profile()::text;
$$;

revoke all on function public.goyame_chat_clear(text, boolean) from public, anon;
revoke all on function public.goyame_chat_clears_get() from public, anon;
grant execute on function public.goyame_chat_clear(text, boolean) to authenticated;
grant execute on function public.goyame_chat_clears_get() to authenticated;
