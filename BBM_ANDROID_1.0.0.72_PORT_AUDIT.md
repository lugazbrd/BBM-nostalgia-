# BBM Android 1.0.0.72 — Source Audit and Web Port Map

Status: APK archive validation and apktool decode succeeded. Original resource-tree import is being automated on `feat/fase5-assets`. This is an implementation record, not a claim that the web port is complete.

## Verified package identity

- Source file: `incoming-apk/BBM_elqy 1.0.0.72.zip`
- ZIP integrity check: passed.
- Android package: `com.bbm`
- Version code/name: `72 / 1.0.0.72`
- Launch activity: `com.bbm.ui.activities.StartupActivity`
- min SDK: 14; target SDK: 17.
- APK has Android resources and manifest; it is not an empty archive or a renamed arbitrary ZIP.
- apktool decode: succeeded.
- Decoded inventory from the first pass: 2,016 files under `res/`, 21 files under `assets/`, 2,158 smali files, and 15 native library files. The web port uses the original UI resources; it does not execute Android bytecode or native libraries.

## Exact native UI structure found in the APK

### Main shell

- `res/layout/activity_main.xml`: content frame above a persistent `MainTabBarView` anchored to the bottom; overlay layer for menu/screen transitions.
- `res/layout/view_main_tab_bar.xml`: original bottom tab bar, nominal height `62.5dip`.
- Visible core destinations are Chats, Contacts, and Groups, flanked by left menu and right action-overflow controls. Invites and Updates are represented as hidden/overflow tab slots in this layout.
- `res/layout/fragment_slide_menu.xml`, `view_slide_menu.xml`, `list_item_slide_menu.xml`, `list_item_top_slide_menu.xml`, `list_item_bottom_slide_menu.xml`: native sliding navigation drawer and its row types.
- `res/layout/view_actionbar_title.xml` and related `view_actionbar_*.xml`: top action bar/title and contextual action-bar pieces.
- `res/drawable/main_tab_bar_tab_background.xml` and `main_tab_bar_tab_background_left.xml`: state selectors using selected/unselected gradients, highlight/base lines, and pressed states.
- Original tab bar background colors: unselected top/bottom `#313131 / #252525`; selected top/bottom `#3d3d3d / #323232`.
- Original slide-menu background/divider: `#101010 / #282828`.

### Home and list screens

- Chats: `fragment_chats.xml` uses a ListView and a native no-chats empty state; row template `list_item_chat.xml`.
- Contacts: `fragment_contacts.xml` has search, header/count, 3-column GridView plus a ListView presentation; row templates `list_item_contact_grid.xml` and `list_item_contact_list.xml`.
- Groups: `fragment_groups.xml` uses a 3-column GridView; row template `list_item_group.xml`.
- Updates: `fragment_updates.xml` uses a ListView; row template `list_item_update.xml`.
- Invites: `fragment_invites.xml` uses a two-way Received/Sent segmented control; row template `list_item_invite.xml`.
- Profile, blocked contacts, group details, group members, group updates, group lobby, group pictures/lists/events, and setup/first-launch flows have dedicated layouts in the APK.

### Conversation

- `activity_conversation.xml` is the source conversation screen.
- Incoming/outgoing messages have separate row templates: `list_item_message_incoming.xml`, `list_item_message_outgoing.xml`.
- Message row structure includes sender, timestamp, avatar, delivery/status icon, and inline body content.
- Native composer includes message editor, emoticon picker, attachment preview/cancel, and voice-note recorder components.
- Original message status resources include ping, sending, sent, delivered, read, failed, draft, and file/music variants.
- `res/raw/emoticons.json`, `emojis.json`, and `flags.json` contain source mappings/data. Original notification/audio files include `notification_bbm.wav` and `beep.ogg`.

## Measured source dimensions

- Action bar: `64dip` (minimal variant: `50dip`).
- Bottom tab bar: `62.5dip`.
- Contacts grid spacing: `2dip`.
- Contacts grid columns: `3`.
- Groups grid columns: `3`.
- Conversation avatar: `40dip`.
- Conversation message-row padding: `8dip`.
- Main tab icon top margin: `12dip`; label bottom margin: `8dip`.
- Standard list title: `19sp`; list subtitle: `16sp`; action-bar title: `20sp`.

## Porting rules

1. Recreate the source shell: top action bar, full-height screen content, native bottom tab bar, left slide menu and right overflow. Do not substitute the later BBM 2.13 top category rail.
2. Recreate each destination using its own source layout. Contacts and groups must retain the source grid/list patterns; updates and invites remain distinct screens.
3. Port original image resources, nine-patches, selectors, animation assets, raw sound, font and emoticon/emoji data with a source-path manifest. Use the right density variant and preserve aspect ratio.
4. Translate Android XML layout behavior to responsive HTML/CSS while retaining the source hierarchy, spacing, sizing, colors, typography, selected/pressed states and interactions.
5. Preserve existing BBMate account, PIN, friend requests, realtime messages, PING, groups, statuses, attachments, voice notes, moderation and database behavior. Do not delete or silently disable existing features.
6. Map every native action to an implemented web action or explicitly record a browser/platform limitation. Android-only APIs (SMS, contacts, NFC, telephony, widgets, background services and Android account manager) cannot be copied as native browser APIs; use a browser-safe equivalent only where possible and do not pretend they are identical.
7. Do not mark a screen or feature complete until its source mapping, web implementation, regression checks and 360px mobile-browser check are recorded.

## Known gaps at audit time

- Pixel screenshot overlay against a running 1.0.0.72 Android app has not been performed.
- Not every native Android capability has a direct web equivalent.
- The current BBMate shell still has a top horizontal five-category rail and a desktop-style split workspace; this is a structural mismatch to be corrected.
- No claim of 100% web-port completion is made by this audit.
