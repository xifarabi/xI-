# Backup codes for two-step sign-in

Supabase has no built-in backup codes for authenticator (TOTP) sign-in, so this adds them.

## How it works

- **Make codes** (Security > Backup codes): 10 one-time codes. Shown once. Stored only as HMAC hashes.
- **Use a code** (login sheet > "Use a backup code"): the code is burned and the authenticator is turned OFF. The user then signs in and sets the authenticator up again (and makes new codes).
- 5 wrong tries lock backup-code login for 15 minutes.
- Making new codes needs a session that already passed the authenticator (aal2).

## Deploy (nothing here changes your live Supabase until you do these)

1. Run `migrations/20261217000000_mfa_backup_codes.sql` in the Supabase SQL editor.
2. Set a secret (keep it private, never put it in the repo):
   `supabase secrets set BACKUP_CODE_PEPPER=$(openssl rand -hex 32)`
3. Deploy the function (the function verifies the token itself):
   `supabase functions deploy mfa-backup --no-verify-jwt`
4. Merge the PR so the website shows the new buttons.

If you change `BACKUP_CODE_PEPPER` later, all existing backup codes stop working; make new ones.
