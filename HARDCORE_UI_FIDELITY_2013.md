> **REFERENSI KRITERIA TEKNIS — TUNDUK PADA KEPUTUSAN PEMILIK TERBARU.**  
> Gunakan untuk memahami prinsip pembuktian fidelity, bukan sebagai izin untuk mengimplementasikan semua fitur yang disebut. Login/emotikon tetap dibekukan dan grup tetap placeholder. Aturan serta prioritas terkini ada di `PROJECT_SOURCE_OF_TRUTH.md`.

# HARDCORE UI FIDELITY — BBM Android 2013

Status: mandatory project acceptance requirement.
Target: BBM for Android launch-era interface (October 2013), with the supplied APK resource set as the primary implementation reference. The repository contains comments identifying its source as BBM_elqy_1.0.0.72; do not infer the uploaded APK's exact version solely from comments until its manifest metadata is independently read.

## Non-negotiable rules
1. Match the original Android BBM UI as closely as the source evidence allows: layout hierarchy, screen flow, dimensions, spacing, colors, typography, icons, nine-patch assets, pressed/selected/disabled states, animations, menus, gestures, and interaction behavior.
2. Do not modernize, beautify, redesign, or invent visual patterns. No generic messenger UI, emoji substitutions for original icons, arbitrary gradients, rounded cards, or invented controls where the APK does not have them.
3. Evidence priority: supplied APK manifest/resources/layouts/drawables > official 2013 BBM Android user guide > contemporaneous 2013 screenshots and reports. Gemini/AI-generated explanations may help discover leads but are not evidence.
4. For each screen/component, record source path/resource, measured values, web implementation path, mismatch, and verification status. Mark unknowns as unknown; never label an assumption as verified.
5. Preserve authentication/login, Supabase schema/data, and existing user-approved behavior. UI work must not silently change auth or backend contracts.
6. Groups remain a nostalgia placeholder only per user decision. Do not build group CRUD or group-info flows.
7. Keep all work on `preview/bbm-original-ui-fixes`; never modify `main`.
8. Do not declare visual fidelity complete based on static CI. Require screenshot comparison at matching viewport/device density and manual interaction checks.

## Verified reference facts
- Official BlackBerry BBM for Android Version 1.0 User Guide was published 2013-07-30. It describes navigation via the ☰ section menu, general screen actions via ⋮, long-press context actions, profile editing, contact invites, chat, emoticons, picture/voice-note attachments, and Ping via the conversation menu.
- The official guide says the app opens on existing chats; tapping a contact opens chat; tapping again opens profile.
- The official guide's message-state legend includes sent, delivered (D), read (R), failed, busy, Ping, and file-attachment indicators.
- Contemporaneous Indonesian UI coverage dated 2013-10-24 documents the Android interface, left/right panels, Chats, Contacts, Groups, Updates, Invites, and chat screen. Liputan6's 2013-10-22 hands-on report explicitly lists the home navigation as Menu, Chats, Contacts, Groups, Option, and the conversation footer as Back, Invite More, Attach, Send, Option.
- The supplied resource audit identifies original APK layouts and assets including `activity_conversation.xml`, `activity_attach.xml`, `view_footer_actionbar.xml`, `emoticon_picker.xml`, Ping icons/selectors, and attachment icons.
- BBM Android 2013 Contacts defaulted to a three-column grid, with a Settings > Contacts > Contact Layout preference to switch to List. Contemporaneous Indonesian coverage (24 Oct 2013) explicitly describes this Grid/List setting; the APK `fragment_contacts.xml` contains both GridView and ListView, and `list_item_contact_grid.xml` / `list_item_contact_list.xml` define their respective item structures.

## First-pass repo audit (preview branch)
- `bbm.js:createChatShell()` currently builds a blue top action bar, chat list, conversation, composer, conversation footer, bottom tab bar, left drawer, and right overflow menu.
- The app currently shows Chats, Contacts, Groups in the bottom bar; Invites and Updates are exposed in the left drawer. Verify this against the exact supplied APK screenshots/layout resources before changing it.
- The composer currently contains a contenteditable message field and an emoticon toggle. This matches the APK structural audit: no separate Send button; the original EditText uses IME_ACTION_SEND and the adjacent ImageButton toggles the emoticon picker.
- Initial web implementation had only Back + overflow in the conversation footer, with Attach hidden inside overflow; this did not match contemporaneous launch-era screenshots. Corrected on 16 Dec 2026: restored Back, Invite More, Attach, Send, and overflow actions using supplied APK drawable assets. Invite More currently reports that multiperson chat is not implemented; it is a known functional gap, not a completed feature. Ping remains in the overflow menu, consistent with the official 2013 guide.
- `phone-frame.css` describes a documentation wrapper, while `bbm-shell.css` overrides the live app shell to full-height and max-width 430px. Verify this responsive shell against real device screenshots; do not assume a phone mockup border belongs in the original app.
- `action-bar.css` sets a 35px action bar and includes a contact-status variant; compare all dimensions against APK resources before changing.
- `bottom-nav.css` is documented as transcribed from `view_main_tab_bar.xml` and APK drawables; verify exact labels, visible tabs, widths, and selected states.
- Corrected Contacts implementation: default grid mode, alternate list mode, and a working Settings selector persisted as a non-auth UI preference (`bbmate-contact-layout`). Both modes use the APK's square contact-image or avatar/title/subtitle row structure and share the same contact search. Static/manual screenshot QA is still pending.
- Corrected Chats implementation: only contacts with an existing message history appear in Chats; accepted contacts with no conversation remain in Contacts. Chat rows now use the APK Busy drawable and align contact name/time on the first row with the message preview below. Static/manual screenshot QA is still pending.

## Required audit order
1. Capture and compare home/Chats screen.
2. Capture and compare Contacts screen (list and grid if supported by target APK).
3. Capture and compare left navigation panel and right action menu.
4. Capture and compare one-to-one conversation: title/status, message bubbles, D/R states, Ping, composer, emoticon panel.
5. Capture and compare attachment activity and pre-send attachment preview.
6. Capture and compare profile and Updates/Invites.
7. Check all icon assets, pressed/selected/disabled states, typography, dimensions, colors, and touch/gesture behavior.
8. Only then implement corrections in small commits and run static checks plus visual/manual QA.

## Acceptance criteria
A screen is not accepted until its structure, visual geometry, assets, and interactions are compared against primary-source evidence. Any unavoidable web-platform difference must be documented explicitly and kept as small as possible.

## Conversation status audit — 16 Dec 2026
- The previous web implementation mapped database columns `delivered_at` and `read_at` to APK D/R drawables and marked incoming messages delivered/read when a conversation was open. This was a web-specific approximation, not verified BBM Android behavior.
- Removed that approximation from the active UI and stopped calling the web-only receipt RPCs. Message timestamps remain; no D/R icon is shown until the original APK behavior and state transitions are established from primary-source evidence.
- The original APK contains candidate state drawable files, but filenames alone do not prove the precise mapping, placement, or delivery/read trigger. Do not re-enable them based only on their names.
- Conversation avatar sizing and row padding are still provisional pending validation against the original layout/resource values and matching-device screenshots. No pixel-identical claim is accepted.
