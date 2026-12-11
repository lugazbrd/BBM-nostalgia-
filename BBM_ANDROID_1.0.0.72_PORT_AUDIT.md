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

## Work completed in the current port pass

- The decoded `res/` tree is now committed under `assets-reserve/bbm-2013/res/` as a source archive and under `assets/bbm/android2013/res/` for the browser port. Git tree verification counted 2,016 files (2,077 total entries including 61 directories); the tree was not truncated.
- The original `assets/` tree is retained in the reserved source folder and copied to the browser asset tree.
- Original 1.0.0.72 tab icons, action-bar background, default avatar, message receipt/status icons, attachment icons, raw sounds, layouts, values, and emoticon data are available under the versioned resource path.
- The app now loads a dedicated `skin-android-2013.css`, uses the source bottom navigation arrangement (left menu, Chats, Contacts, Groups, right overflow), and exposes Updates/Invites from overflow. A dark navigation drawer and 3-column contact/group presentation were added without deleting the existing realtime/backend feature paths.
- The asset manifest now points the main navigation, message status, attachment, emoticon affordance, and audio slots to the 1.0.0.72 resources. Service-worker cache was advanced to include the new skin and versioned resource manifest.
- GitHub static-check workflow runs for the JavaScript, CSS, asset-manifest, and service-worker changes returned success in the current pass. This validates automated checks only; it is not a physical Android browser acceptance test.

## Remaining verification

- Verify exact visual geometry and colors against a running 1.0.0.72 client at matching Android density and screen size. The layout XML and source values are mapped, but no side-by-side device screenshot comparison has yet been performed.
- Audit every menu/action and each screen (chat, contact grid/list, groups, updates, received/sent invites, profile, group features, setup, settings, attachment picker, emoticon picker, voice notes, dialogs) against its original source behavior.
- Android-only capabilities such as SMS, phone contacts, NFC, telephony, native widgets, account manager, background services and Android system intents require browser-safe equivalents or must be explicitly marked unsupported. They cannot be claimed identical.
- Run the full two-account regression checklist and manual mobile-browser testing before calling the web port complete.

## Follow-up hardening pass

- The native-style drawer header now opens the BBMate profile editor; its Settings and Help entries remain reachable. The redundant top-right BBMate menu button is hidden in the Android 2013 skin so the bottom action-overflow remains the single navigation overflow.
- Added explicit static checks that all required 1.0.0.72 manifest slots point into the versioned source resource tree, and that the private decoded source archive exists.
- Corrected the Cloudflare static-asset ignore rules so `assets-reserve/bbm-2013/` is not published as a public static directory. The web-port copy remains available under `assets/bbm/android2013/`.
- Automated syntax and required-asset validation steps completed successfully for the hardening pass. This still does not replace manual mobile-browser testing or pixel comparison against the original Android app.

## Resumed implementation pass — blocked contacts

- Replaced the contact-profile "Hapus kontak" dead-end notice with a real BBMate block action using the existing `public.blocks` table and its existing insert policy.
- The contact loader now excludes IDs blocked by the current user, without changing friendships rows or deleting conversation history.
- Added a "Kontak diblokir" management entry in the existing settings/menu flow, with profile lookup and unblock action using the existing `blocks` DELETE policy.
- Added responsive styling for the blocked-contact list.
- No database schema, migration, existing account, message, or storage data was changed.
- Automated validation is pending for this resumed pass. Manual Android-browser testing remains outstanding.
