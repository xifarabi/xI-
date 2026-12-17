-- Run once in Supabase → SQL Editor: remove the old push-notification tables/functions
drop function if exists public.goyame_save_push_sub(text, text, text, text);
drop function if exists public.goyame_delete_push_sub(text);
drop table if exists public.goyame_push_subs;
