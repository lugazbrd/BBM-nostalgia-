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

**Fresh database only:** `supabase/BBMate_ALL_IN_ONE.sql` contains migrations 0001–0016 in one transaction.

**Existing database already at 0015 (current project):** run `supabase/NEXT_0016.sql` once to apply the attachment-access hardening. Do not run `NEXT_0015.sql` again, the all-in-one file, or repeat prior migrations. For older databases, use only the next unapplied migration in order: `NEXT_0009_TO_0011.sql` is specifically for a database at 0008, `NEXT_0012.sql` is for a database at 0011, `NEXT_0013.sql` is for a database at 0012, and `NEXT_0014.sql` is for a database at 0013. Never run an upgrade script if any migration it contains has already been applied. See [ROADMAP.md](ROADMAP.md).

For new signups, Supabase Auth settings determine whether email confirmation is required. The profile row is created automatically by a database trigger.

### Current security/profile migrations

The development branch includes migrations 0017–0020 for contact lookup, private profile avatars, security hardening, and profile personal-message permissions. The active Supabase project has the corresponding changes applied; do not run the fresh-database bundle on it. See [ROADMAP.md](ROADMAP.md) for the latest database state and verification notes.

## Owner badge

After the owner's account has been registered, follow `OWNER_BADGE.md` to activate the blue owner check. The badge is not an official BlackBerry verification.

## Deploy

The site is static and can be deployed to Cloudflare Pages or another HTTPS static host. The GitHub repository should remain private; Cloudflare Pages can connect to a private repository after authorization. For Cloudflare Pages, use no build command and set the repository root (`/`) as the output directory. The root `_headers` file applies browser security headers and a Content Security Policy. The supplied `config.js` already contains the public Supabase URL and publishable key for this project. Follow `DEPLOY.md` for the exact settings and Supabase Auth redirect configuration.

## Privacy and security notes

- Profile lookup by exact email uses the authenticated `find_profile_by_email` database function.
- Migration 0011 limits profile columns and removes PIN from email lookup results. Migration 0013 adds a SECURITY DEFINER function that returns only the signed-in user's own PIN; do not expose the PIN through broad profile reads.
- Migration 0014 limits status visibility to the owner and accepted contacts.
- Migration 0015 removes direct profile-email read access and narrows the email-lookup RPC to return only account ID.
- Migration 0016 restricts recipient file access to the exact attachment path referenced by a message addressed to that recipient.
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
