# BBM reference audit for BBMate

**Reference baseline:** the user's uploaded **BBM 2.13.1.14 Android APK** (`BBM 2.13.1.14(cara.my.id).zip.apk`). This is a later BBM Android release than the original 2013 launch; its resource tree includes Channels, stickers, voice/video calling, group albums/events/lists, location sharing, broadcast, multi-person chat, QR/barcode, and voice notes. The web app ports browser-compatible behaviors onto BBMate's existing Supabase model; it does not execute the Android APK or copy its native Java runtime.

## Product model

Classic BBM was a private, identity-based messaging network. Its core loop was: create a profile and unique PIN → invite another person → both sides accept the contact relationship → chat with delivery/read/typing feedback → keep profile/status updates visible to contacts. Groups, broadcast, media sharing, and Updates extended that loop.

The Android 1.0 guide describes the main navigation and behaviors: Chats open by tapping a contact, contact profiles can be opened separately, long-press exposes contextual actions, and the general overflow menu exposes screen-level actions. The guide also documents profile, PIN/barcode, invites, chat, emoticons, groups, history, and updates.

## Feature coverage

| Classic BBM capability | BBMate implementation observed | Coverage / gap |
|---|---|---|
| BBM ID / profile | Email/password account; display name, avatar, availability, personal message, generated 8-digit PIN; PIN QR share/scan added | Partial. No saved status presets or previous status history. |
| Contact discovery | Exact email or PIN lookup; outgoing pending request; incoming accept | Partial. No QR/NFC invitation. Lookup rate limiting still needs implementation. |
| Two-way contact consent | Pending friendship and recipient acceptance | Present in core flow. Must be runtime-tested with two accounts. |
| One-to-one chat | Supabase Realtime text chat, history paging, reply/copy/forward, edit/retract | Present, but delivery semantics and reconnect behavior need runtime testing. |
| Message status D/R | Read receipt RPC and UI label for read; sent checkmark | Partial. No explicit delivered (D) state in UI; database has delivered_at but current frontend does not use it. |
| Typing indicator | No typing/presence channel found in frontend | Missing. |
| Ping | Special message body, receiver-side vibration/toast while chat is open | Partial. Not a full native/device-level attention alert; browser background behavior differs. |
| Pictures and files | Private one-to-one attachments, 10 MB limit, signed URLs; private/group location sharing; voice-note recording/playback in private chats | Partial. No group attachments, in-app camera, or native call transport. |
| Voice notes | No recording/playback workflow found | Missing. |
| Emoticons / AutoText | 20 original vector emoticons and a categorized AutoText picker | Partial. Not the original BlackBerry asset set. |
| Broadcast message | No broadcast composer or recipient selection flow found | Missing. |
| Multi-person chat | No ad-hoc multi-person chat flow found | Missing. Persistent groups are a different feature. |
| BBM Groups | Create group, email-based add-member RPC, realtime text chat, reactions, member roster, event cards/RSVP and shared checklists encoded as group_messages | Partial. No group albums/picture comments or dedicated group activity feed. Current invitation adds members directly rather than a pending accept flow. |
| Updates / Feeds | 24-hour text status_posts feed | Partial. Classic BBM Updates also surfaced contact profile-picture and personal-message changes; those event types are not implemented. |
| Contact management | Contacts and invitations tabs | Partial. No contact categories, custom per-contact names, delete/block UI, or hidden-update controls. |
| Chat history | Persistent server history, 50-message paging, search among loaded messages | Partial. No per-user save-history setting. |
| Account recovery | Password reset email flow | Present in code; needs runtime test against configured redirect URLs. |
| PWA / web access | Static SPA, service worker, manifest, Supabase Auth/DB/Storage/Realtime | Web-first implementation; not a native BlackBerry client. |
| Legal / trust | Independence disclaimer in auth/menu | Partial. Footer About/Terms/Privacy labels are not links; terms and privacy pages are absent. |

## APK 2.13.1.14 resource inventory

The APK archive passed ZIP integrity validation and contains 5,149 entries: 534 assets, 4,574 resources, 17 native libraries, compiled Android manifest/resources, and DEX bytecode. The Fase 4 repartition archive contains 5,153 entries. The active web asset pack maps 213 UI/feature assets (201 emoticon PNGs, default avatar, navigation/action icons, and notification audio); 4,936 unused/native/SDK resources are retained in the archive's reserve tree rather than deployed as web assets.

Resource names confirm these additional native screens/components:
- Channels: `fragment_channels_main`, `activity_channel_chat_list`, `activity_channel_owner_profile`, channel post/profile/feed layouts.
- Voice/video calling: `ic_voice_call`, `ic_voice_video`, `chat_bubble_call_event`, call notification sounds.
- Voice notes: `chat_bubble_voicenote`, `view_quick_share_voicenote`, recording start/stop sounds.
- Group collaboration: group pictures/albums, comments, events, shared lists, list items, member screens, group updates.
- Multi-person chat and barcode: `activity_mpc_profile`, `activity_team_chat_barcode`, `ic_mpc_barcode`.
- Location: location and Glympse message bubble layouts.
- Broadcast, private-chat requests, blocked contacts, and sticker/emoticon store resources.

The APK resource tree is evidence of native feature surfaces, not proof that those native services remain available. Features that require a new shared data model, realtime signaling, media transport, or platform-only APIs cannot be made fully functional by copying image files alone. Under the current scope, database, core auth/system, and security are frozen; those features must either use existing tables/channels safely or remain clearly marked as pending rather than being faked.

## BBMate architecture observed

- Static single-page frontend: `index.html`, `app.js`, `style.css`.
- Supabase JS client is loaded from jsDelivr; browser config contains the public publishable key only.
- Supabase Auth handles email/password and password recovery.
- Postgres stores profiles, friendships, private messages, groups, group membership, group messages, status posts, reactions, reports, and blocks.
- RLS policies restrict private messages to participants, group messages to members, status posts to owner/accepted contacts, and profile fields to self/linked users.
- Storage buckets `chat-attachments` and `profile-avatars` are private; signed URLs are used to display files.
- Realtime channels deliver private and group message inserts/updates.
- No dedicated server/edge function layer was found in the current frontend architecture.

## Security and reliability observations

- The main user-generated text renderers inspected escape HTML or use DOM `textContent`; no obvious stored-XSS path was found in the inspected chat/feed/profile renderers. Continue auditing every new dynamic HTML surface.
- Profile avatar storage is private and has owner/contact access policies.
- A real database permission defect was found: `profiles.status_text` lacked authenticated SELECT/UPDATE column grants even though the frontend queried and updated it. Migration `0020_profile_status_text_permissions.sql` now grants only that column; RLS remains in force.
- The eight application RPCs that remain callable by authenticated users use `SECURITY DEFINER`; their search paths are pinned. Their bodies were inspected for caller/ownership checks. Supabase Advisor still reports them for review because the role can execute SECURITY DEFINER functions; do not revoke them blindly because the frontend depends on them.
- PIN lookup uses an eight-digit numeric identifier and currently has no per-account attempt throttling. Add rate limiting before public launch.
- Supabase Auth leaked-password protection is still disabled and must be enabled in Auth settings.
- The current database contains legacy `feed_posts` and `groups` tables with permissive authenticated SELECT policies; both were empty at audit time and are not used by the current frontend. Review whether to retire or lock them down before public launch.
- A static code audit is not an end-to-end test. Two-account tests are still required for invitations, D/R, realtime, storage, groups, and reconnects.

## Recommended implementation order

### P0 — Make existing core reliable and safe
1. Finish two-account runtime tests for signup/login/recovery, contacts, chat, read receipts, profile/avatar, group access, and private attachments.
2. Add PIN/email lookup throttling and abuse controls for contact requests and messages.
3. Enable leaked-password protection in Supabase Auth.
4. Define and enforce group membership limits and safe member invitation behavior.
5. Add working About, Terms, and Privacy pages with the independent-project disclaimer and warning not to share sensitive data.
6. Verify delivery/read semantics and message state after reconnect/offline conditions.

### P1 — Restore the distinctive BBM feel
1. Explicit D and R indicators with a real delivered timestamp/state.
2. Typing indicator with a short-lived Realtime presence/broadcast channel.
3. Contact profile view, custom local contact names, contact categories, delete/block, and hide-updates controls.
4. Updates feed entries for profile-picture and personal-message changes, not only 24-hour text posts.
5. Group member list, group avatar/name management, and member/admin controls.

### P2 — Expand beyond the core
1. Broadcast messages and ad-hoc multi-person chats.
2. Voice notes and group attachments/albums.
3. Shared group lists and events/calendar.
4. PIN QR/barcode sharing.
5. Stickers, location sharing, and other later-era BBM extras.

## Primary references

- BlackBerry, *BBM for Android User Guide*, Version 1.0 (2013): https://techcrunch.com/wp-content/uploads/2013/08/bbm_for_android-1-0_user_guide-beta.pdf
- BlackBerry press release, BBM cross-platform launch/features (2013): https://www.sec.gov/Archives/edgar/data/1070235/000107023513000120/pr102213.htm
- BlackBerry press release, BBM for Android/iPhone launch (2013): https://www.sec.gov/Archives/edgar/data/1070235/000107023513000100/pr091813b.htm
- BlackBerry release describing BBM Feeds and profile updates (2014): https://www.sec.gov/Archives/edgar/data/1070235/000107023514000104/pr073114.htm


## Two selectable UI generations — research baseline

The UI switch is a presentation preference, not a second messaging system. Both modes use the same Supabase Auth session, profile/PIN, friendship records, private messages, groups, attachments, and Realtime subscriptions.

### BBM Original — BlackBerry handheld era

Reference the BlackBerry OS-era BBM experience (roughly BBM 5–7): compact list rows, profile/availability at the top, PIN-based identity, contact list, one-to-one chat, delivery/read feedback, Ping, and groups. This mode is intentionally a visual interpretation for the web; it does not claim to emulate BlackBerry OS APIs or reproduce proprietary artwork.

### BBM Android — first cross-platform era

Reference the initial BBM for Android release in 2013: Chats, Contacts, Groups, Updates, Invites, profile/PIN, swipe/menu-style navigation, broadcast and multi-person chat entry points, and BBM Groups. Later additions such as BBM Voice, Channels, stickers, and later Material Design are not treated as baseline 1.0 features.

### Cross-mode compatibility rules

- Both modes share one account, PIN, contacts, message history, and group membership.
- A message sent in either mode is stored once in the existing common message tables and is visible in the other mode through the same Realtime channel.
- Mode switching must never create a second account, duplicate a message, reset a chat, or change authorization.
- A capability absent from one era must degrade gracefully in that UI; it must not block delivery of the underlying message.
- The current implementation adds a local UI preference only. It does not store credentials or add a database migration.

### Primary historical sources

- BlackBerry official cross-platform availability announcement (18 September 2013): https://www.sec.gov/Archives/edgar/data/1070235/000107023513000100/pr091813b.htm
- BlackBerry official cross-platform launch/features (22 October 2013): https://www.sec.gov/Archives/edgar/data/1070235/000107023513000120/pr102213.htm
- BBM for Android 1.0 guide coverage and navigation summary: https://techcrunch.com/2013/08/22/blackberry-posts-user-guides-for-ios-android-versions-of-bbm-ahead-of-launch/
- Contemporary Indonesian hands-on description of BBM Android 2013 navigation: https://www.liputan6.com/amp/726435/asyiknya-bbm-an-di-android
- BlackBerry OS-era BBM user guide summary: https://manuals.plus/m/20df191a1a10133aa75bb4aab43507e66447a6a2d960bdb161c7adf00e06f731.pdf
