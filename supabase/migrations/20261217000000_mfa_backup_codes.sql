-- Backup (recovery) codes for two-step sign-in.
-- Codes are stored only as HMAC hashes. Only the Edge Function (service role) can touch these tables.

create table if not exists public.mfa_backup_codes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  code_hash   text not null,
  used_at     timestamptz,
  created_at  timestamptz not null default now(),
  unique (user_id, code_hash)
);

create index if not exists mfa_backup_codes_user_unused_idx
  on public.mfa_backup_codes (user_id) where used_at is null;

-- Failed-attempt counter + temporary lock, so backup codes cannot be guessed.
create table if not exists public.mfa_backup_attempts (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  failed       smallint not null default 0,
  locked_until timestamptz
);

-- RLS on with NO policies = nobody but the service role can read or write.
alter table public.mfa_backup_codes    enable row level security;
alter table public.mfa_backup_attempts enable row level security;

revoke all on public.mfa_backup_codes    from anon, authenticated;
revoke all on public.mfa_backup_attempts from anon, authenticated;
