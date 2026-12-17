-- Run once in Supabase → SQL Editor: social links on a profile
alter table public.profiles add column if not exists socials jsonb not null default '{}'::jsonb;

create or replace function public.goyame_socials_set(p_links jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare k text; v text; clean jsonb := '{}'::jsonb;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_links is null or jsonb_typeof(p_links) <> 'object' then raise exception 'bad links'; end if;
  for k, v in select key, value #>> '{}' from jsonb_each(p_links) loop
    if k not in ('facebook','messenger','instagram','whatsapp','email','website','hide_no') then continue; end if;
    if v is null or v = '' then continue; end if;
    if k = 'hide_no' then if v = '1' then clean := clean || jsonb_build_object(k, v); end if; continue; end if;
    if k = 'email' and v ~ '^mailto:[^\s<>"'']{3,180}$' then clean := clean || jsonb_build_object(k, v);
    elsif k <> 'email' and v ~ '^https://[^\s<>"'']{4,190}$' then clean := clean || jsonb_build_object(k, v);
    else raise exception 'bad link: %', k; end if;
  end loop;
  update public.profiles set socials = clean where user_id = auth.uid();
end $$;

create or replace function public.goyame_socials_get(p_no text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((select socials from public.profiles where user_no = p_no limit 1), '{}'::jsonb)
  where auth.uid() is not null;
$$;

revoke all on function public.goyame_socials_set(jsonb) from public, anon;
revoke all on function public.goyame_socials_get(text) from public, anon;
grant execute on function public.goyame_socials_set(jsonb) to authenticated;
grant execute on function public.goyame_socials_get(text) to authenticated;
