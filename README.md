# BBMate

BBMate is an independent, browser-based classic-messenger nostalgia project by **Lugas Firdaus**. It uses original interface code and artwork inspired by the general look and feel of classic mobile messengers. It is not affiliated with, endorsed by, or an official product of BlackBerry or classic BBM-era messengers.

## Current implementation

- Supabase email/password registration and sign-in
- Profile display name, editable status and private account PIN (not exposed in profile reads)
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

**This is an in-progress independent messenger project, not a finished full-featured service.** Voice notes, location sharing, sticker packs, moderation and production security review remain pending. The consolidated SQL file is prepared; perform a fresh-project and existing-project dry-run review before executing it.

## Supabase setup

Use the existing Supabase project configured in `config.js`. Never put a `service_role` key in frontend code.

Run the consolidated setup script `supabase/BBMate_ALL_IN_ONE.sql` in Supabase Dashboard → SQL Editor. It includes migrations 0001–0011 in dependency order as a single transaction. The individual migration files remain available for controlled incremental deployments; do not run the consolidated script and individual migrations in the same setup sequence.
For new signups, Supabase's Auth settings determine whether email confirmation is required. The profile row is created automatically by a database trigger.

### Owner badge

After the owner's account has been registered, follow `OWNER_BADGE.md` to activate the blue owner check. The badge is not an official BlackBerry verification.

## Deploy

The site is static and can be deployed to Cloudflare Pages or another HTTPS static host. For Cloudflare Pages, connect this GitHub repository and use the repository root as the build output directory; no build command is required. The supplied `config.js` already contains the public Supabase URL and publishable key for this project.

## Privacy and security notes

- Profile lookup by exact email uses the authenticated `find_profile_by_email` database function.
- Profile columns are limited; profiles are readable by the owner, friendship-linked users, and fellow group participants.
- Friend requests can only be created by the sender and accepted by the recipient.
- Message inserts require an accepted friendship.
- Review Supabase Auth, database backups, storage rules and abuse controls before inviting the public.

## Project information

- Author: **Lugas Firdaus**
- Donation: optional, via [Saweria](https://saweria.co/Lugas)
- See `DONATIONS.md`, `AUTHOR.md`, and `OWNER_BADGE.md` for details.
