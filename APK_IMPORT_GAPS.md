# APK import gap register

Branch: `preview/bbm-original-ui-fixes`
Source archive: `BBM_apkasli.zip` (13,291,210 bytes)
Purpose: track source APK resources that must be imported byte-for-byte before they are used by the web port.

## Confirmed source archive inventory

The uploaded archive contains 1,949 ZIP entries, including 1,905 files under `res/` and `assets/`. Its resource tree includes 181 files in `res/layout/`, 8 files in `res/menu/`, 1,669 drawable files across density folders, and 6 files in `res/raw/`.

## Checked against the current preview branch

### Present by exact path

- `assets/original-apk/res/layout/activity_attach.xml`
- `assets/original-apk/res/layout/activity_conversation.xml`
- `assets/original-apk/res/layout/view_footer_actionbar.xml`
- `assets/original-apk/res/layout/view_footer_actionbar_item.xml`
- `assets/original-apk/res/drawable/selector_ping_action.xml`
- `assets/original-apk/res/raw/emoticons.json`
- `assets/original-apk/res/raw/beep.ogg`
- `assets/original-apk/res/raw/notification_bbm.wav`

Presence by path does not prove byte-for-byte identity with the uploaded archive. Hash comparison is still required.

### Missing by exact path in the current preview branch

- `assets/original-apk/res/layout/activity_own_profile.xml`
- `assets/original-apk/res/layout/activity_profile.xml`
- `assets/original-apk/res/layout/fragment_slide_menu.xml`
- `assets/original-apk/res/layout/list_item_slide_menu.xml`
- `assets/original-apk/res/layout/view_secondary_slide_menu.xml`
- `assets/original-apk/res/layout/emoticon_picker.xml`
- `assets/original-apk/res/layout/view_emoticon_picker.xml`

These source files exist in `BBM_apkasli.zip`; similarly named files from another resource tree are not substitutes.

## Current status

- Resource inventory: inspected.
- Exact-path presence checks: partial, listed above.
- Byte-for-byte verification for all 1,905 source files: not yet completed.
- Missing source resources: not yet imported into the repository.
- Web runtime visual verification: not part of this import check.

Do not mark the APK asset import complete until the missing source files are added and the complete source-to-repository hash comparison passes.
