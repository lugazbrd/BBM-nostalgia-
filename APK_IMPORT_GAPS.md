# APK import gap register

Branch: `preview/bbm-original-ui-fixes`
Source archive: `BBM_apkasli.zip` (13,291,210 bytes)
Purpose: track source APK resources that must be imported byte-for-byte before they are used by the web port.

## Confirmed source archive inventory

The uploaded archive contains 1,949 ZIP entries, including 1,905 files under `res/` and `assets/`. Its resource tree includes 181 files in `res/layout/`, 8 files in `res/menu/`, 1,669 drawable files across density folders, and 6 files in `res/raw/`.

## Current preview branch path audit

Audited the recursive Git tree at commit `71fcb7d681e873b023a3974bdd9f7fbe9b545cc2`. The repository contains 4,579 blobs under `assets/original-apk/res/`, including 457 layout paths, 76 menu paths, and 14 raw paths. These counts are repository contents, not proof that every file came from the uploaded source APK.

### Priority source paths present

- Layouts: `activity_main.xml`, `fragment_contacts.xml`, `fragment_groups.xml`, `fragment_chats.xml`, `fragment_updates.xml`, `activity_conversation.xml`, `activity_group_conversation.xml`, `chat_bubble_text.xml`, `chat_bubble_generic_incoming.xml`, `chat_bubble_generic_outgoing.xml`, `activity_attach.xml`, `activity_own_profile.xml`, `activity_profile.xml`, `fragment_slide_menu.xml`, `list_item_slide_menu.xml`, `view_secondary_slide_menu.xml`, `emoticon_picker.xml`, `view_emoticon_picker.xml`, `view_footer_actionbar.xml`, `view_footer_actionbar_item.xml`.
- Raw resources: `beep.ogg`, `notification_bbm.wav`, `emojis.json`, `emoticons.json`, `extras.json`, `flags.json`.
- Menus: `activity_conversation.xml`, `contacts_select_more.xml`, `encode.xml`, `history.xml`.

The seven layouts added in commit `71fcb7d681e873b023a3974bdd9f7fbe9b545cc2` are now present at their exact requested paths.

### Known source paths still missing by exact path

- `assets/original-apk/res/layout/fragment_invites.xml`
- `assets/original-apk/res/menu/blocked_invites_menu.xml`
- `assets/original-apk/res/menu/chat_menu_conference.xml`
- `assets/original-apk/res/menu/chats_menu.xml`
- `assets/original-apk/res/menu/contacts_menu.xml`

These names are listed in the source archive inventory from the earlier APK inspection. Do not substitute similarly named files from another resource tree.

## Verification limits and next actions

- Exact-path presence has been checked against the current GitHub tree.
- The seven newly committed XML files were fetched from GitHub successfully. Their XML is Android binary XML, so a UTF-8 text fetch is not valid.
- Source-to-repository byte-for-byte verification and SHA-256 comparison for all 1,905 source resources have NOT been completed.
- The current session's data-analysis/Python capability is temporarily unavailable; do not claim hash verification or attempt to bypass that limit with another executor.
- Next import batch must obtain the five missing source files directly from `BBM_apkasli.zip`, preserve bytes, then compare hashes. Continue with remaining source APK layouts, menus, drawables, raw/audio assets and other resources only after source-to-repository comparisons.
- Do not change login, redesign UI, implement Janji Temu, or mark APK asset import complete until full source-to-repository verification passes.
- Web runtime visual verification remains separate from resource import verification.
