# BBM 2013 original asset audit — Android rebuild

Reference source: user-provided `BBM_apkasli(1).zip`, dated 2013-10-23 in archive metadata. The extracted resource pack contains **1,884 resource files** across drawable densities, layouts, animations, menus, raw media, and XML.

## Original resources now integrated in the Android app

### Previously present
- `actionbar_background.png`
- `ic_tab_chats.png`
- `ic_tab_contacts.png`
- `ic_tab_groups.png`
- `ic_tab_updates.png`
- `ic_item_message_ping.png`
- `chat_bubble_incoming.9.png`
- `chat_bubble_outgoing.9.png`
- `ic_tab_invites.xml` (vector wrapper in the app)

### Added in this visual pass
- `actionbar_background_dark.png` — original dark BBM bar texture used for bottom navigation.
- `chat_bottom_bar_background.png` (original pixels; legacy NinePatch metadata stripped for AAPT2 compatibility) — original conversation composer background.
- `chat_input_background.png` (original pixels; legacy NinePatch metadata stripped for AAPT2 compatibility) — original message input field background.
- `chat_attachment_button.png` — original attachment action icon.
- `chat_send_button.png` (original pixels; legacy NinePatch metadata stripped for AAPT2 compatibility) — original send button background.
- `default_avatar.png` — original default profile avatar used in contact/conversation rows.

### Code changes in this pass
- Main tab strip now uses the original dark BBM bar asset instead of a flat custom color.
- Tab icons use the original asset set at their native 28dp dimensions.
- Conversation header uses the original BBM action-bar background.
- Message composer uses original BBM background/input/attachment/send assets.
- Contact and conversation rows use the original default avatar instead of a generic green dot.

## Original resources not yet integrated

The extracted pack has many additional resources. These remain out of the Android app pending screen-by-screen mapping and feature decisions:

- Main-menu and overflow icons: broadcast, multi-person chat, create/join group, settings, history, share, profile, invite, etc.
- Message-state icons: sent, delivered, read, unread, failed, draft, clock.
- Additional navigation and action icons: scan-to-invite, search, add, accept, ignore, share, copy PIN, view comments.
- Profile and contact resources: profile picture controls, status selectors, availability/busy indicators, categories, badges.
- Group resources: group avatars, event/list/picture tiles, admin key, group management actions.
- Attachment resources: picture, camera, location, contacts, appointments, voice note and file icons.
- Additional chat bubble variants and conversation backgrounds.
- Original emoticon/emoji assets and picker resources.
- Animations (12 files), layouts (185 files including landscape variants), menus (8 files), raw media (6 files), and XML resources (3 files).

## Why the full original layout set is not copied wholesale

The original APK layouts are compiled Android binary XML and refer to BlackBerry-specific custom classes (for example, `com.bbm.ui.*` and `com.bbm.*`) that do not exist in this independent Kotlin app. Copying those layouts as-is would not produce a working screen. They must be mapped and recreated using Android platform views while reusing original drawable assets wherever compatible.

Some original assets are also specific to features that are not implemented yet (voice notes, broadcast, group albums, location sharing, etc.). They are intentionally not presented as active features.

## Verification status

- Resource source has been recovered and inspected.
- Added assets are committed to `android-native-rebuild`.
- Kotlin UI now references the added resources.
- CI build for the latest visual pass is pending at the time of this audit.
- Pixel-level comparison and runtime testing on a physical Android device are still required.
