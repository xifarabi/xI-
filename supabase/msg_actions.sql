-- Edit a single message + keep the other person's chat in sync (edits / deletions).
-- Already applied to the project via migration "goyame_msg_edit_and_sync". Safe to re-run.
-- Delete uses the functions you already had: goyame_msg_hide (for me) and goyame_msg_delete (for everyone).
alter table public.messages add column if not exists edited_at timestamptz;

create or replace function public.goyame_msg_edit(p_id bigint, p_body text)
returns timestamptz language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare b text := btrim(coalesce(p_body, '')); t timestamptz := now(); n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if b = '' then raise exception 'empty message'; end if;
  if char_length(b) > 1000 then raise exception 'message too long'; end if;
  update public.messages set body = b, edited_at = t
   where id = p_id and sender = auth.uid() and (expires_at is null or expires_at > now());
  get diagnostics n = row_count;
  if n = 0 then raise exception 'message not found'; end if;
  return t;
end $$;

create or replace function public.goyame_msg_sync(p_peer_no text)
returns table (id bigint, edited boolean, body text)
language plpgsql stable security definer set search_path = pg_catalog, public, auth as $$
#variable_conflict use_column
declare me uuid := auth.uid(); peer uuid; hidden_through bigint := 0;
begin
  if me is null then return; end if;
  select user_id into peer from public.profiles where user_no = btrim(p_peer_no);
  if peer is null or peer = me then return; end if;
  select coalesce(h.hidden_through_id, 0) into hidden_through
    from public.goyame_chat_hidden h where h.user_id = me and h.peer_id = peer;
  hidden_through := coalesce(hidden_through, 0);
  return query
  select t.id, (t.edited_at is not null), case when t.edited_at is not null then t.body else null end
  from (
    select x.id, x.edited_at, x.body
    from public.messages x
    where ((x.sender = me and x.receiver = peer) or (x.sender = peer and x.receiver = me))
      and x.id > hidden_through
      and (x.expires_at is null or x.expires_at > now())
      and not exists (select 1 from public.goyame_msg_hidden mh where mh.user_id = me and mh.msg_id = x.id)
    order by x.id desc
    limit 200
  ) t
  order by t.id;
end $$;

revoke all on function public.goyame_msg_edit(bigint, text) from public, anon;
revoke all on function public.goyame_msg_sync(text) from public, anon;
grant execute on function public.goyame_msg_edit(bigint, text) to authenticated;
grant execute on function public.goyame_msg_sync(text) to authenticated;
