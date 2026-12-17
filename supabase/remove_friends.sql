-- Friend requests and blocking removed: anyone signed in can message any number (20 per minute).
-- Old tables goyame_friends / goyame_blocks are left in place with their data.
create or replace function public.goyame_send(p_to_no text, p_body text)
returns bigint language plpgsql security definer set search_path to 'public', 'auth' as $function$
declare me uuid := auth.uid(); peer uuid; msg text := btrim(p_body); new_id bigint;
begin
  if me is null then raise exception 'not signed in'; end if;
  if msg is null or char_length(msg) = 0 then raise exception 'empty message'; end if;
  if char_length(msg) > 1000 then raise exception 'message too long'; end if;
  select user_id into peer from public.profiles where user_no = btrim(p_to_no);
  if peer is null then raise exception 'user not found'; end if;
  if peer = me then raise exception 'cannot message yourself'; end if;
  if (select count(*) from public.messages where sender = me and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too many messages';
  end if;
  insert into public.messages (sender, receiver, body) values (me, peer, msg) returning id into new_id;
  return new_id;
end $function$;
