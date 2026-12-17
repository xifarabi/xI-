-- Voice messages. Already applied to the project; safe to re-run.
-- The bucket "voice" must exist (private, 5 MB, audio types only):
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice', 'voice', false, 5242880,
        array['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/aac','audio/x-m4a','audio/wav'])
on conflict (id) do nothing;

-- true when the signed-in user is sender/receiver of a message that points at this file
create or replace function public.goyame_voice_can_read(p_name text)
returns boolean language sql stable security definer set search_path = pg_catalog, public, auth as $$
  select auth.uid() is not null and exists (
    select 1 from public.messages m
    where (m.sender = auth.uid() or m.receiver = auth.uid())
      and m.body like ('[voice]' || p_name || '|%')
  );
$$;
revoke all on function public.goyame_voice_can_read(text) from public, anon;
grant execute on function public.goyame_voice_can_read(text) to authenticated;

drop policy if exists "voice own insert" on storage.objects;
drop policy if exists "voice own delete" on storage.objects;
drop policy if exists "voice chat read"  on storage.objects;
create policy "voice own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'voice' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "voice own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'voice' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "voice chat read" on storage.objects for select to authenticated
  using (bucket_id = 'voice' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.goyame_voice_can_read(name)
  ));
