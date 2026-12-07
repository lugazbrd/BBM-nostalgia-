# BBMate

BBMate is an independent, browser-based classic-messenger nostalgia project by **Lugas Firdaus**. It uses original interface code and artwork inspired by the general look and feel of classic mobile messengers. It is not affiliated with, endorsed by, or an official product of BlackBerry or classic BBM-era messengers.

## Current implementation

- Supabase email/password registration and sign-in
- Profile display name, editable status message and generated PIN
- Classic-inspired green navigation and Chats / Contacts / Feeds / Groups tabs
- Contact requests with recipient acceptance
- One-to-one text messaging through Supabase
- 24-hour text status feed
- Group creation, email-based member invitations and realtime group text chat
- Private file and image attachments in one-to-one chats (10 MB maximum; requires migration 0005)
- Read receipts for one-to-one messages (requires migration 0006)
- Owner/admin group invitations by email (requires migration 0007)
- Edit own text messages within 15 minutes and retract own messages (requires migration 0008)
- Copy, reply, and forward text messages
- Emoji reactions on private and group messages (requires migration 0009)
- Realtime message updates and private-chat read receipts
- Emoticon picker and Ping action
- Search within the currently loaded chat history
- Per-message copy and reply actions; forward text messages to another account by email
- Responsive classic-inspired layout for phones and desktop
- Reserved owner verification badge (requires manual activation)

**This is an in-progress independent messenger project, not a finished full-featured service.** Voice notes, location sharing, sticker packs, moderation and further security review are still pending. Apply migrations 0001–0010 in order before using BBMate. Migration 0010 tightens group-message membership checks; run it even if earlier migrations were already applied. Migration 0010 tightens group-message membership checks; run it even if earlier migrations were already applied.

## Supabase setup

Use the existing Supabase project configured in `config.js`. Never put a `service_role` key in frontend code.

Run these SQL migrations in Supabase Dashboard → SQL Editor, in this exact order:

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_owner_verified_badge.sql`
3. `supabase/migrations/0003_security_and_friend_lookup.sql`
4. `supabase/migrations/0004_groups_and_status.sql`
5. `supabase/migrations/0005_private_attachments.sql`
6. `supabase/migrations/0006_read_receipts.sql`
7. `supabase/migrations/0007_group_invites.sql`
8. `supabase/migrations/0008_message_edit_retract.sql`
9. `supabase/migrations/0009_message_reactions.sql`
10. `supabase/migrations/0010_group_message_membership_fix.sql`

For new signups, Supabase's Auth settings determine whether email confirmation is required. The profile row is created automatically by a database trigger.

### Owner badge

After the owner's account has been registered, follow `OWNER_BADGE.md` to activate the blue owner check. The badge is not an official BlackBerry verification.

## Deploy

The site is static and can be deployed to Cloudflare Pages or another HTTPS static host. For Cloudflare Pages, connect this GitHub repository and use the repository root as the build output directory; no build command is required. The supplied `config.js` already contains the public Supabase URL and publishable key for this project.

## Privacy and security notes

- Profile lookup by exact email uses the authenticated `find_profile_by_email` database function.
- Profile rows are visible only to the owner and people with a friendship record.
- Friend requests can only be created by the sender and accepted by the recipient.
- Message inserts require an accepted friendship.
- Review Supabase Auth, database backups, storage rules and abuse controls before inviting the public.

## Project information

- Author: **Lugas Firdaus**
- Donation: optional, via [Saweria](https://saweria.co/Lugas)
- See `DONATIONS.md`, `AUTHOR.md`, and `OWNER_BADGE.md` for details.
