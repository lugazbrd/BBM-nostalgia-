# APK import gap register

Branch: `preview/bbm-original-ui-fixes`
Source archive: `BBM_apkasli.zip` (13,291,210 bytes)
Purpose: track source APK resources that must be imported byte-for-byte before they are used by the web port.

## Confirmed source archive inventory

The uploaded archive contains 1,949 ZIP entries, including 1,905 files under `res/` and `assets/`. Its resource tree includes 181 files in `res/layout/`, 8 files in `res/menu/`, 1,669 drawable files across density folders, and 6 files in `res/raw/`.

## Confirmed priority resource paths in the preview branch

The following paths were confirmed present in the branch tree before the latest import:

- Layouts: `activity_main.xml`, `fragment_contacts.xml`, `fragment_groups.xml`, `fragment_chats.xml`, `fragment_updates.xml`, `activity_conversation.xml`, `activity_group_conversation.xml`, `chat_bubble_text.xml`, `chat_bubble_generic_incoming.xml`, `chat_bubble_generic_outgoing.xml`, `activity_attach.xml`, `activity_own_profile.xml`, `activity_profile.xml`, `fragment_slide_menu.xml`, `list_item_slide_menu.xml`, `view_secondary_slide_menu.xml`, `emoticon_picker.xml`, `view_emoticon_picker.xml`, `view_footer_actionbar.xml`, `view_footer_actionbar_item.xml`.
- Raw resources: `beep.ogg`, `notification_bbm.wav`, `emojis.json`, `emoticons.json`, `extras.json`, `flags.json`.
- Menus: `activity_conversation.xml`, `contacts_select_more.xml`, `encode.xml`, `history.xml`.

## Latest exact-path import

Commit: [a099a2c00cb5291e8a1410c8bd082010f964bd4f](https://github.com/lugazbrd/BBM-nostalgia-/commit/a099a2c00cb5291e8a1410c8bd082010f964bd4f)

GitHub confirms this commit contains exactly these five new paths and no other changed files:

- `assets/original-apk/res/layout/fragment_invites.xml`
- `assets/original-apk/res/menu/blocked_invites_menu.xml`
- `assets/original-apk/res/menu/chat_menu_conference.xml`
- `assets/original-apk/res/menu/chats_menu.xml`
- `assets/original-apk/res/menu/contacts_menu.xml`

The five files are present and fetchable from GitHub. Copilot reports that their SHA-256 hashes match the source ZIP; this claim has not been independently recomputed in this audit.

## Verification limits and next actions

- Exact-path presence for the five latest files is confirmed against GitHub.
- Do not infer byte-for-byte identity from path presence. Record source and destination SHA-256 for each batch, and retain the command output or manifest as evidence.
- The full source-to-repository comparison for all 1,905 resource files remains incomplete.
- Next batch: compare every source `res/raw/` entry and its corresponding `assets/original-apk/res/raw/` destination against the ZIP, including original audio bytes. Copy only genuinely missing or mismatched source entries; do not overwrite without reporting the mismatch and its cause. Then proceed through drawable density folders and remaining layouts/menus/XML/assets in bounded batches.
- Do not generate substitute icons, audio, layouts, or other resources. Do not rewrite existing app code during resource import.
- Do not change login, redesign UI, implement Janji Temu, or mark APK asset import complete until full source-to-repository verification passes.
- Web runtime visual verification remains separate from resource import verification.
