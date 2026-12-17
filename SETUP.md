# Galaxy site setup (Supabase only)

## Files
- `index.html` – the whole site (chat, voice messages, profile, settings)
- `manifest.webmanifest`, `icon-512.png` – install as an app
- `_headers` – security headers (Cloudflare Pages)
- `supabase/*.sql` – database parts

## Supabase → SQL Editor (run once, in this order; skip any you already ran)
1. `supabase/presence.sql` – online / last seen
2. `supabase/socials.sql` – social links
3. `supabase/chat_delete.sql` – delete a whole chat (for me / for everyone)
4. `supabase/msg_actions.sql` – edit one message, keep both sides in sync
5. `supabase/voice.sql` – voice messages (bucket `voice` + who can listen)
6. `supabase/profile_views.sql` – who viewed your profile
7. `supabase/remove_friends.sql` – messaging without friend requests or blocking

Deleting a single message uses `goyame_msg_hide` (for me) and `goyame_msg_delete` (for everyone),
which already exist in the project.

## Profile views
- Your own Profile page shows small avatars of the latest viewers at the top right; tap to see everyone who viewed it, newest first.

## Using the chat
- Hold a message: Copy / Edit / Delete for me / Delete for everyone. Double-tap: copy.
- Empty box: mic (tap to record, pause, send, or bin to cancel). Typing: send.
- ⋮ at the top of a chat: Clear chat.

## Removing the old push system (one time)
- SQL Editor → run `supabase/remove_push.sql`.
- Terminal: `supabase functions delete send-push`
- Terminal (optional): `supabase secrets unset VAPID_PUBLIC VAPID_PRIVATE VAPID_SUBJECT`
