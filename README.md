# BBMate

BBMate is an independent, browser-based BBM nostalgia hangout by **Lugas Firdaus**: a playful place to revisit the classic BBM look, sounds, emoticons, PING and social features with friends. It is made for fun and nostalgia, not to compete with WhatsApp or operate as a mission-critical messaging service. It is not affiliated with, endorsed by, or an official product of BlackBerry.

## Current implementation

- Supabase email/password registration and sign-in
- Profile display name and editable status; private PIN lookup is restricted to the signed-in account (requires migration 0013)
- Classic BBM-era inspired blue interface with Chats / Contacts / Groups / Updates / Invitations navigation
- Two selectable visual generations: BBM Original (BlackBerry handheld era) and BBM Android (early cross-platform era); both share the same account, PIN, contacts, messages, groups, and realtime backend
- Contact requests with recipient acceptance
- One-to-one text messaging through Supabase
- 24-hour text status feed (migration 0014 limits visibility to the owner and accepted contacts; migration 0015 keeps profile emails private)
- Group creation, email-based member invitations and realtime group text chat
- Private file and image attachments in one-to-one chats (10 MB maximum; requires migration 0005)
- Read receipts for one-to-one messages (requires migration 0006)
- Owner/admin group invitations by email (requires migration 0007)
- Edit own text messages within 15 minutes and retract own messages (requires migration 0008)
- Copy, reply, and forward text messages
- Emoji reactions on private and group messages (requires migration 0009)
- Realtime message updates and private-chat read receipts
- Emoticon picker and Ping action
- Realtime typing indicator using ephemeral Supabase Broadcast (no schema changes)
- Voice-note recording and playback in private chats using the existing private attachment bucket
- Broadcast messages to selected accepted contacts as separate private messages
- BBM PIN QR sharing and camera scanning where the browser supports BarcodeDetector
- Group member roster and multi-person group-chat creation
- Location sharing in private and group chats via browser geolocation
- Group event cards with attendance responses and shared checklists using existing group_messages
- Search within the currently loaded chat history
- Per-message copy and reply actions; forward text messages to another account by email
- Responsive classic-inspired layout for phones and desktop
- Reserved owner verification badge (requires manual activation)

**This is an in-progress nostalgia project for casual use and fun with friends.** The priority is faithful BBM-era presentation, original assets and enjoyable core interactions—not enterprise scale or WhatsApp-level service guarantees. Existing chat and social features remain part of the experience; they are not a promise of mission-critical delivery. Voice notes, location sharing, sticker packs and final visual/device testing remain in progress. The detailed implementation status and next steps are tracked in [ROADMAP.md](ROADMAP.md). The classic BBM feature comparison is documented in [BBM_REFERENCE_AUDIT.md](BBM_REFERENCE_AUDIT.md).

## Supabase setup

Use the Supabase project configured in `config.js`. Never put a `service_role` key in frontend code.

**Fresh database only:** `supabase/BBMate_ALL_IN_ONE.sql` contains migrations 0001–0022 in one transaction. It is only for a brand-new Supabase project.

**Current live database:** do not run `BBMate_ALL_IN_ONE.sql` or replay old upgrade scripts. Migrations 0021 (delivered receipts/realtime publication) and 0022 (group foreign-key correction) are applied and verified. The live schema also contains the profile avatar/status fields and delivery receipt column used by the current app. For any future change, inspect the live migration history and schema first, then apply only the next unapplied migration. See [ROADMAP.md](ROADMAP.md).

For new signups, Supabase Auth settings determine whether email confirmation is required. The profile row is created automatically by a database trigger.

### Current security/profile migrations

The repository includes migrations 0017–0022 for PIN/email contact lookup, profile avatars, security hardening, profile status-text permissions, delivered receipts/realtime, and group foreign-key alignment. The live schema was checked for `profiles.avatar_url`, `profiles.status_text`, `messages.delivered_at`, the delivery/read RPCs, and `group_members` / `group_messages` foreign keys to `chat_groups(id)`. Do not run the fresh-database bundle on the live project.

## Owner badge

After the owner's account has been registered, follow `OWNER_BADGE.md` to activate the blue owner check. The badge is not an official BlackBerry verification.

## Deploy

The live test site is deployed as a Cloudflare Worker named `bbmate` using Workers Static Assets (not Cloudflare Pages): [open BBMate](https://bbmate.lugas-firdaus01.workers.dev/). The Worker currently serves static assets directly and has no service bindings. Keep the GitHub repository private. Use the root `_headers` file for browser security headers and CSP. The supplied `config.js` contains only the browser-safe Supabase URL and publishable key. Follow `DEPLOY.md` for deployment and Supabase Auth redirect settings.

## Privacy and security notes

- Profile lookup by exact email uses the authenticated `find_profile_by_email` database function.
- Migration 0011 limits profile columns and removes PIN from email lookup results. Migration 0013 adds a SECURITY DEFINER function that returns only the signed-in user's own PIN; do not expose the PIN through broad profile reads.
- Migration 0014 limits status visibility to the owner and accepted contacts.
- Migration 0015 removes direct profile-email read access and narrows the email-lookup RPC to return only account ID.
- Migration 0016 restricts recipient file access to the exact attachment path referenced by a message addressed to that recipient.
- Migration 0021 adds recipient-only delivery receipts and publishes the realtime tables used by the app.
- Migration 0022 retargets `group_members.group_id` and `group_messages.group_id` to `chat_groups(id)`; this was verified on the live database.
- Friend requests can only be created by the sender and accepted by the recipient.
- Message inserts require an accepted friendship.
- Group-message membership policy needs migration 0010 before public use.
- Review Supabase Auth, database backups, storage rules and abuse controls before inviting the public.

## Project information

- Author: **Lugas Firdaus**
- Donation: optional, via [Saweria](https://saweria.co/Lugas)
- See `DONATIONS.md`, `AUTHOR.md`, `OWNER_BADGE.md`, and [ROADMAP.md](ROADMAP.md) for details.

## ZIP export

A GitHub Actions workflow named **Export BBMate ZIP** creates a downloadable source archive on pushes to `main`.
