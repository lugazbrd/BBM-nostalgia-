# APK Asset Audit — 16 December 2026

## Scope

This audit covers source inventory and byte identity only. It does not approve UI placement, runtime behavior, or overall visual fidelity.

- Repository: `lugazbrd/BBM-nostalgia-`
- Branch: `preview/bbm-original-ui-fixes`
- Source archive: `BBM_apkasli.zip`
- Source archive size: 13,291,210 bytes
- Source archive SHA-256: `c30480eb9371e05a54823fa33acb2461aa8ae6cd0e999dcc3931dbd6cd27093b`

## Source archive inventory

The ZIP contains 1,949 entries, of which 1,905 are files under `res/` and `assets/` (the importable resource set).

| Resource group | Files |
|---|---:|
| `res/drawable/` | 414 |
| `res/drawable-hdpi/` | 292 |
| `res/drawable-ldpi/` | 303 |
| `res/drawable-mdpi/` | 302 |
| `res/drawable-xhdpi/` | 355 |
| `res/drawable-xxhdpi/` | 3 |
| **All drawable folders** | **1,669** |
| `res/layout/` | 181 |
| `res/layout-land/` | 3 |
| `res/layout-ldpi/` | 1 |
| `res/layout-mdpi/` | 1 |
| `res/menu/` | 8 |
| `res/raw/` | 6 |
| `res/anim/` | 12 |
| `res/xml/` | 3 |
| `assets/` (all nested files) | 21 |
| **Total source files** | **1,905** |

## Source package validation

The separately supplied `BBM_original_APK_assets_pack.zip` was compared against the APK ZIP directly:

- APK `res/` + `assets/` files: 1,905
- Pack files: 1,905
- Missing from pack: 0
- Extra in pack: 0
- Files with differing bytes: 0

Therefore the asset pack is an exact byte-for-byte extraction of the 1,905 source resource files.

Pack SHA-256: `cd40cb1ee0210e3ed3bea5db08a4e1ed77838380181fe35cba6c3c599e167ec1`.

## Repository import inventory

At branch commit `309e0f7c93c7546d1d3b938f1f9719535625a453`:

- The recursive Git tree contains 6,354 files below `assets/original-apk/`.
- The import manifest `assets/original-apk/IMPORT_SHA256SUMS.csv` contains 1,905 source-to-destination rows.
- Every one of the 1,905 destination paths named by that manifest exists in the branch tree.
- The manifest records equal source and destination SHA-256 values on all 1,905 rows.
- Its `missing=1,720`, `replaced=154`, and `matched=31` values describe the import-time classification; they are not the current missing-file count.

Important verification boundary: the current branch tree and manifest were checked, and representative binary files were fetched and byte-compared. The 1,905 current destination files have not yet all been independently downloaded and re-hashed in this audit. The manifest equality is recorded as repository evidence, not presented as a fresh independent re-hash of every destination.

Representative direct GitHub byte comparisons of web-facing aliases against their corresponding `assets/original-apk/` copies that passed:
- `assets/sounds/beep.ogg`
- `assets/settings/actionbar_background.png`
- `assets/contacts/ic_busy_tiny.png`
- `assets/attach/ic_attach_picture.png`

The original layout, menu, Ping drawable, and notification sound paths were confirmed present in GitHub; their independent byte comparison against the uploaded source archive is still covered by the full re-hash task below, not claimed as completed here.

## Web-facing aliases outside the raw APK archive

The branch contains 131 files below `assets/` outside `assets/original-apk/` (130 non-Markdown files plus one README). These are convenience aliases, derivatives, or web-specific copies; their existence does not prove source identity.

A direct hash comparison found:
- `assets/sounds/beep.ogg`: exact APK bytes.
- `assets/settings/actionbar_background.png`: exact APK bytes.
- `assets/contacts/ic_busy_tiny.png`: exact APK bytes.
- `assets/attach/ic_attach_picture.png`: exact APK bytes.
- `assets/ping/ic_item_message_ping.png`: initially differed from the APK drawable (379-byte alias versus 708-byte source).

The Ping alias was replaced with the exact bytes from `assets/original-apk/res/drawable-xhdpi/ic_item_message_ping.png` in commit `309e0f7c93c7546d1d3b938f1f9719535625a453`. A subsequent read-back confirmed the alias and source have the same Git blob SHA and identical base64 content.

Previously recorded nine-patch handling: `chat_bubble_incoming_clean.png` and `chat_bubble_outgoing_clean.png` are browser-ready PNG conversions. The prior pixel comparison found their rendered pixels identical to the APK nine-patch images, while the bytes differ because Android `npTc` metadata is not retained. These must be labeled as format conversions, not byte-identical source files.

## Remaining work before Asset Audit can be marked complete

1. Independently re-hash all 1,905 current `assets/original-apk/` destinations against the source archive, rather than relying only on the stored manifest.
2. Map all 130 non-Markdown web-facing alias files to exact APK source paths or explicitly document each intentional browser-format conversion.
3. For aliases with matching filenames in multiple density folders, verify the correct density/source variant rather than matching by basename alone.
4. Identify any web-facing images, icons, or sounds with no source match; replace them only with the correct APK source asset or document why a browser-specific conversion is unavoidable.
5. Keep this asset inventory separate from UI usage checks: an imported file is not automatically approved for use on a screen.

## Current status

**Source archive and extracted pack: verified exact.**

**Repository raw import: all 1,905 manifest destination paths present; manifest hashes agree; representative direct byte checks pass. Full independent re-hash pending.**

**Web alias audit: partial. One confirmed mismatch was corrected; remaining aliases still require mapping.**

Do not proceed to UI matching as a completed stage until the remaining checks above are resolved.

## Alias provenance verification — 17 December 2026

Pemeriksaan ulang dilakukan pada Git tree commit `96cf65953f6d14d9e9d308ed9774e12d3897960e` (branch `preview/bbm-original-ui-fixes`). Metode: membandingkan Git blob SHA setiap alias dengan seluruh blob di bawah `assets/original-apk/`. Git blob SHA identik membuktikan isi blob Git identik, bukan sekadar nama atau ukuran yang sama.

Hasil: **125 dari 130 alias** mempunyai pasangan exact-byte di arsip ekstrak APK. Lima alias tidak mempunyai blob identik. Dua di antaranya adalah konversi nine-patch yang sebelumnya sudah dicatat; tiga sisanya belum punya bukti asal/konversi yang cukup.

### 125 alias dengan pasangan byte-identik

- `assets/actionbar/back.png` → `assets/original-apk/res/drawable-xhdpi/back.png` (Git blob SHA identik).
- `assets/actionbar/ic_badge.png` → `assets/original-apk/res/drawable-xhdpi/ic_badge.png` (Git blob SHA identik).
- `assets/actionbar/ic_top_new_chat.png` → `assets/original-apk/res/drawable-xhdpi/ic_top_new_chat.png` (Git blob SHA identik).
- `assets/attach/ic_attach_appointments.png` → `assets/original-apk/res/drawable-xhdpi/ic_attach_appointments.png` (Git blob SHA identik).
- `assets/attach/ic_attach_contacts.png` → `assets/original-apk/res/drawable-xhdpi/ic_attach_contacts.png` (Git blob SHA identik).
- `assets/attach/ic_attach_file.png` → `assets/original-apk/res/drawable-xhdpi/ic_attach_file.png` (Git blob SHA identik).
- `assets/attach/ic_attach_location.png` → `assets/original-apk/res/drawable-xhdpi/ic_attach_location.png` (Git blob SHA identik).
- `assets/attach/ic_attach_picture.png` → `assets/original-apk/res/drawable-xhdpi/ic_attach_picture.png` (Git blob SHA identik).
- `assets/attach/ic_attach_voicenote.png` → `assets/original-apk/res/drawable-xhdpi/ic_attach_voicenote.png` (Git blob SHA identik).
- `assets/attach/ic_camera.png` → `assets/original-apk/res/drawable-mdpi/ic_camera.png` (Git blob SHA identik).
- `assets/broadcast/selection_border.9.png` → `assets/original-apk/res/drawable-xhdpi/selection_border.9.png` (Git blob SHA identik).
- `assets/contacts/contact_search_cancel_mark.png` → `assets/original-apk/res/drawable-xhdpi/contact_search_cancel_mark.png` (Git blob SHA identik).
- `assets/contacts/ic_busy_tiny.png` → `assets/original-apk/res/drawable-xhdpi/ic_busy_tiny.png` (Git blob SHA identik).
- `assets/contacts/selection_border.9.png` → `assets/original-apk/res/drawable-xhdpi/selection_border.9.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x01.png` → `assets/original-apk/res/drawable/emoticon_0x01.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x02.png` → `assets/original-apk/res/drawable/emoticon_0x02.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x03.png` → `assets/original-apk/res/drawable/emoticon_0x03.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x04.png` → `assets/original-apk/res/drawable/emoticon_0x04.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x05.png` → `assets/original-apk/res/drawable/emoticon_0x05.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x06.png` → `assets/original-apk/res/drawable/emoticon_0x06.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x07.png` → `assets/original-apk/res/drawable/emoticon_0x07.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x08.png` → `assets/original-apk/res/drawable/emoticon_0x08.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x09.png` → `assets/original-apk/res/drawable/emoticon_0x09.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x0a.png` → `assets/original-apk/res/drawable/emoticon_0x0a.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x0b.png` → `assets/original-apk/res/drawable/emoticon_0x0b.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x0c.png` → `assets/original-apk/res/drawable/emoticon_0x0c.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x0d.png` → `assets/original-apk/res/drawable/emoticon_0x0d.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x0e.png` → `assets/original-apk/res/drawable/emoticon_0x0e.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x0f.png` → `assets/original-apk/res/drawable/emoticon_0x0f.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x10.png` → `assets/original-apk/res/drawable/emoticon_0x10.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x12.png` → `assets/original-apk/res/drawable/emoticon_0x12.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x13.png` → `assets/original-apk/res/drawable/emoticon_0x13.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x14.png` → `assets/original-apk/res/drawable/emoticon_0x14.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x15.png` → `assets/original-apk/res/drawable/emoticon_0x15.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x16.png` → `assets/original-apk/res/drawable/emoticon_0x16.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x17.png` → `assets/original-apk/res/drawable/emoticon_0x17.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x18.png` → `assets/original-apk/res/drawable/emoticon_0x18.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x19.png` → `assets/original-apk/res/drawable/emoticon_0x19.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x1a.png` → `assets/original-apk/res/drawable/emoticon_0x1a.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x1b.png` → `assets/original-apk/res/drawable/emoticon_0x1b.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x1c.png` → `assets/original-apk/res/drawable/emoticon_0x1c.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x1d.png` → `assets/original-apk/res/drawable/emoticon_0x1d.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x1e.png` → `assets/original-apk/res/drawable/emoticon_0x1e.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x1f.png` → `assets/original-apk/res/drawable/emoticon_0x1f.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x20.png` → `assets/original-apk/res/drawable/emoticon_0x20.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x21.png` → `assets/original-apk/res/drawable/emoticon_0x21.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x22.png` → `assets/original-apk/res/drawable/emoticon_0x22.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x23.png` → `assets/original-apk/res/drawable/emoticon_0x23.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x24.png` → `assets/original-apk/res/drawable/emoticon_0x24.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x25.png` → `assets/original-apk/res/drawable/emoticon_0x25.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x26.png` → `assets/original-apk/res/drawable/emoticon_0x26.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x27.png` → `assets/original-apk/res/drawable/emoticon_0x27.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x28.png` → `assets/original-apk/res/drawable/emoticon_0x28.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x29.png` → `assets/original-apk/res/drawable/emoticon_0x29.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x2a.png` → `assets/original-apk/res/drawable/emoticon_0x2a.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x2b.png` → `assets/original-apk/res/drawable/emoticon_0x2b.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x2c.png` → `assets/original-apk/res/drawable/emoticon_0x2c.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x2d.png` → `assets/original-apk/res/drawable/emoticon_0x2d.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x2e.png` → `assets/original-apk/res/drawable/emoticon_0x2e.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x2f.png` → `assets/original-apk/res/drawable/emoticon_0x2f.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x30.png` → `assets/original-apk/res/drawable/emoticon_0x30.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x31.png` → `assets/original-apk/res/drawable/emoticon_0x31.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x32.png` → `assets/original-apk/res/drawable/emoticon_0x32.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x33.png` → `assets/original-apk/res/drawable/emoticon_0x33.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x34.png` → `assets/original-apk/res/drawable/emoticon_0x34.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x35.png` → `assets/original-apk/res/drawable/emoticon_0x35.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x36.png` → `assets/original-apk/res/drawable/emoticon_0x36.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x37.png` → `assets/original-apk/res/drawable/emoticon_0x37.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x38.png` → `assets/original-apk/res/drawable/emoticon_0x38.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x39.png` → `assets/original-apk/res/drawable/emoticon_0x39.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x3c.png` → `assets/original-apk/res/drawable/emoticon_0x3c.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x3d.png` → `assets/original-apk/res/drawable/emoticon_0x3d.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x41.png` → `assets/original-apk/res/drawable/emoticon_0x41.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x42.png` → `assets/original-apk/res/drawable/emoticon_0x42.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x43.png` → `assets/original-apk/res/drawable/emoticon_0x43.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x44.png` → `assets/original-apk/res/drawable/emoticon_0x44.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x45.png` → `assets/original-apk/res/drawable/emoticon_0x45.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x46.png` → `assets/original-apk/res/drawable/emoticon_0x46.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x48.png` → `assets/original-apk/res/drawable/emoticon_0x48.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x4c.png` → `assets/original-apk/res/drawable/emoticon_0x4c.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x4d.png` → `assets/original-apk/res/drawable/emoticon_0x4d.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x4e.png` → `assets/original-apk/res/drawable/emoticon_0x4e.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x4f.png` → `assets/original-apk/res/drawable/emoticon_0x4f.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x53.png` → `assets/original-apk/res/drawable/emoticon_0x53.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x55.png` → `assets/original-apk/res/drawable/emoticon_0x55.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x58.png` → `assets/original-apk/res/drawable/emoticon_0x58.png` (Git blob SHA identik).
- `assets/emoticons/emoticon_0x5b.png` → `assets/original-apk/res/drawable/emoticon_0x5b.png` (Git blob SHA identik).
- `assets/groups/admin_key.png` → `assets/original-apk/res/drawable-xhdpi/admin_key.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_1.png` → `assets/original-apk/res/drawable/default_group_1.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_2.png` → `assets/original-apk/res/drawable/default_group_2.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_3.png` → `assets/original-apk/res/drawable/default_group_3.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_4.png` → `assets/original-apk/res/drawable/default_group_4.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_5.png` → `assets/original-apk/res/drawable/default_group_5.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_6.png` → `assets/original-apk/res/drawable/default_group_6.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_7.png` → `assets/original-apk/res/drawable/default_group_7.png` (Git blob SHA identik).
- `assets/groups/defaults/default_group_8.png` → `assets/original-apk/res/drawable/default_group_8.png` (Git blob SHA identik).
- `assets/groups/ic_badge.png` → `assets/original-apk/res/drawable-xhdpi/ic_badge.png` (Git blob SHA identik).
- `assets/groups/ic_badge_40_40.png` → `assets/original-apk/res/drawable-xhdpi/ic_badge_40_40.png` (Git blob SHA identik).
- `assets/groups/ic_group_add_contact.png` → `assets/original-apk/res/drawable-xhdpi/ic_group_add_contact.png` (Git blob SHA identik).
- `assets/groups/ic_item_message_clock.png` → `assets/original-apk/res/drawable-xhdpi/ic_item_message_clock.png` (Git blob SHA identik).
- `assets/inputbar/emoticon_button.png` → `assets/original-apk/res/drawable-xhdpi/emoticon_button.png` (Git blob SHA identik).
- `assets/inputbar/emoticon_button_selected.png` → `assets/original-apk/res/drawable-xhdpi/emoticon_button_selected.png` (Git blob SHA identik).
- `assets/inputbar/emoticon_page_selected.png` → `assets/original-apk/res/drawable-xhdpi/emoticon_page_selected.png` (Git blob SHA identik).
- `assets/inputbar/emoticon_page_unselected.png` → `assets/original-apk/res/drawable-xhdpi/emoticon_page_unselected.png` (Git blob SHA identik).
- `assets/ping/ic_item_message_ping.png` → `assets/original-apk/res/drawable-xhdpi/ic_item_message_ping.png` (Git blob SHA identik).
- `assets/settings/actionbar_background.png` → `assets/original-apk/res/drawable-xhdpi/actionbar_background.png` (Git blob SHA identik).
- `assets/settings/bbm_logo.png` → `assets/original-apk/res/drawable-xxhdpi/ic_launcher.png` (Git blob SHA identik).
- `assets/settings/drill_down_button.png` → `assets/original-apk/res/drawable-xhdpi/drill_down_button.png` (Git blob SHA identik).
- `assets/sounds/beep.ogg` → `assets/original-apk/res/raw/beep.ogg` (Git blob SHA identik).
- `assets/sounds/notification_bbm.wav` → `assets/original-apk/res/raw/notification_bbm.wav` (Git blob SHA identik).
- `assets/system/chat_message_divider.9.png` → `assets/original-apk/res/drawable-xhdpi/chat_message_divider.9.png` (Git blob SHA identik).
- `assets/tabbar-original/actions_bar.png` → `assets/original-apk/res/drawable-mdpi/actions_bar.png` (Git blob SHA identik).
- `assets/tabbar-original/ic_tab_actionoverflow_centered.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_actionoverflow_centered.png` (Git blob SHA identik).
- `assets/tabbar-original/ic_tab_taboverflow_dark.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_taboverflow_dark.png` (Git blob SHA identik).
- `assets/tabbar-original/main_tab_bar_tab_base_line.9.png` → `assets/original-apk/res/drawable-xhdpi/main_tab_bar_tab_base_line.9.png` (Git blob SHA identik).
- `assets/tabbar-original/main_tab_bar_tab_high_line.9.png` → `assets/original-apk/res/drawable-xhdpi/main_tab_bar_tab_high_line.9.png` (Git blob SHA identik).
- `assets/tabbar-original/main_tab_bar_tab_overflow_shadow.png` → `assets/original-apk/res/drawable-xhdpi/main_tab_bar_tab_overflow_shadow.png` (Git blob SHA identik).
- `assets/tabbar-original/main_tab_bar_tab_pressed.png` → `assets/original-apk/res/drawable-xhdpi/main_tab_bar_tab_pressed.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_actionoverflow_centered.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_actionoverflow_centered.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_chats.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_chats.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_contacts.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_contacts.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_groups.png` → `assets/original-apk/res/drawable-xhdpi/ic_mainmenu_groups.png`, `assets/original-apk/res/drawable-xhdpi/ic_tab_groups.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_invites.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_invites.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_taboverflow.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_taboverflow.png` (Git blob SHA identik).
- `assets/tabicons/ic_tab_updates.png` → `assets/original-apk/res/drawable-xhdpi/ic_tab_updates.png` (Git blob SHA identik).

### Lima alias tanpa pasangan blob identik

- `assets/chat_bubble_incoming_clean.png` — konversi browser dari nine-patch APK; byte berbeda karena metadata Android `npTc` dihilangkan. Pixel hasil render sebelumnya dilaporkan identik; tetap dikategorikan konversi, bukan salinan byte-identik.
- `assets/chat_bubble_outgoing_clean.png` — konversi browser dari nine-patch APK; byte berbeda karena metadata Android `npTc` dihilangkan. Pixel hasil render sebelumnya dilaporkan identik; tetap dikategorikan konversi, bukan salinan byte-identik.
- `assets/inputbar/attach.png` — kemudian dipulihkan byte-identik dari `assets/original-apk/res/drawable-xhdpi/attach.png`; lihat bagian “Perbaikan alias attach”. 
- `assets/inputbar/edit_background_enabled.png` — konversi nine-patch mdpi; crop konten setelah border 1 px dibuang terbukti pixel-identik (RGBA).
- `assets/inputbar/edit_background_selected.png` — konversi nine-patch mdpi; crop konten setelah border 1 px dibuang terbukti pixel-identik (RGBA).

### Batas verifikasi

- 125 hasil exact-byte di atas diverifikasi lewat identitas Git blob SHA di tree GitHub; ini memverifikasi isi file pada commit yang diperiksa.
- Pada saat audit awal, tiga kandidat inputbar hanya pemetaan sementara. Pemeriksaan lanjutan kemudian memulihkan `attach.png` byte-identik dan membuktikan dua background sebagai crop pixel-identik dari nine-patch mdpi; lihat koreksi status inputbar di bagian bawah dokumen.
- Pemeriksaan ini tidak menyelesaikan re-hash independen seluruh 1.905 file terhadap ZIP APK asli. Tahap audit aset tetap **SEBAGIAN**.


### Koreksi status inputbar — 17 Desember 2026

Bagian pemeriksaan awal di bawah ini superseded oleh verifikasi lanjutan. Status final yang berlaku:

- `assets/inputbar/attach.png` dipulihkan dari `assets/original-apk/res/drawable-xhdpi/attach.png`. Git blob SHA kedua file identik: `13bf16d337dc8ace8661b47775733c36da48d871`. File alias kini byte-identik; catatan lama tentang PNG invalid menggambarkan kondisi sebelum perbaikan.
- `assets/inputbar/edit_background_enabled.png` cocok pixel RGBA dengan crop isi nine-patch mdpi setelah border 1 px dibuang. Ukuran hasil crop 20×21.
- `assets/inputbar/edit_background_selected.png` cocok pixel RGBA dengan crop isi nine-patch mdpi setelah border 1 px dibuang. Ukuran hasil crop 22×23.
- Dua background tidak perlu diubah. Catatan awal yang menyebut pixel belum dibandingkan atau belum terbukti adalah status sebelum verifikasi akhir dan tidak lagi berlaku.

**Batas yang masih terbuka:** re-hash independen seluruh 1.905 file repository terhadap ZIP APK asli belum selesai. Audit alias juga belum menutup semua aspek pemakaian runtime/visual; jangan menyamakan provenance aset dengan validasi UI.


## Attachment alias density correction — 17 December 2026

All six icons currently used by the web Attachment Activity have exact Git blob identity with APK resources. Five aliases (picture, location, voice note, contacts, file) match the APK xhdpi resources at 75×75 PNG pixels. The camera alias is different in density: `assets/attach/ic_camera.png` matches `res/drawable-mdpi/ic_camera.png` at 40×40, not the xhdpi camera drawable. The APK also contains `ic_attach_appointments.png` at xhdpi 75×75; the web six-item list does not use it. This establishes asset provenance only, not which rows the native `constructAttachListData` displays.

Native `list_item_attach.xml` uses an intrinsic-size ImageView (`wrap_content`) while web CSS forces every attachment icon to 40×40 CSS px. The native Activity ListView references `divider_attach_list`; current web row CSS has no explicit divider. These are documented comparison points, not approved runtime changes.


### Attachment ListView divider provenance — 17 December 2026

`activity_attach.xml` references `divider_attach_list`. APK density variants are present with exact tree/blob identities: ldpi `a93b322263861deab40a589ae8708c1abfc34068` (1×1 px), mdpi `7348d7f6eec58915a2883031734c82edbac78e65` (1×2 px), hdpi `89b6ce16103f9f8fcdc14c38022121ed8a218e81` (1×3 px), xhdpi `dd78e2059d3c0d8f0fd59fbce5be32b4865e862c` (1×4 px). This establishes the native divider resource and confirms the web row CSS currently lacks an explicit equivalent. Visual pixel/color matching still requires a screenshot comparison at a controlled density/viewport.


### API 17+ Attachment row variant — 17 December 2026

Decoded `res/layout-v17/list_item_attach.xml` (blob `0eb0102bf3efc614ec2d9b0cfd185cf8f268024b`). Unlike the base layout, the v17 variant includes RTL start/end attributes for ImageView alignment/padding and TextView placement, and references resources for row padding, icon padding, text size, and top margin. The resource table needed to resolve those IDs is absent, so v17 exact dimensions/background remain **BELUM DIVERIFIKASI**. See `APK_SOURCE_AUDIT.md` for the decoded attribute details.


## Independent source ZIP ↔ asset-pack recheck — 17 December 2026

The two original Library archives were materialized and rechecked directly in the working environment:

- `BBM_apkasli.zip`: 13,291,210 bytes; SHA-256 `c30480eb9371e05a54823fa33acb2461aa8ae6cd0e999dcc3931dbd6cd27093b`.
- `BBM_original_APK_assets_pack.zip`: 6,719,263 bytes; SHA-256 `cd40cb1ee0210e3ed3bea5db08a4e1ed77838380181fe35cba6c3c599e167ec1`.
- Independently enumerated `res/` + `assets/` regular files in the APK: 1,905.
- Asset-pack regular files: 1,905.
- Exact relative-path set equality: yes (0 missing, 0 extra).
- SHA-256 comparison of every matching file: 0 mismatches.

This independently reconfirms the **source archive extraction package**. It does not re-hash the 1,905 Git repository destination blobs; that separate repository verification remains open because the full branch archive was not available in the working environment. Do not mark the repository raw import re-hash complete based on this result.


## Direct Attachment alias recheck on current preview ref — 17 December 2026

The six Attachment icon aliases were fetched again from the current preview ref and compared with their APK source files by Git blob SHA. All six pairs are exact-byte matches:

| Web alias | APK source | Git blob SHA (both files) |
|---|---|---|
| `assets/attach/ic_camera.png` | `res/drawable-mdpi/ic_camera.png` | `7398bc92b28544f6c8ceb2dfa704b1319dd39085` |
| `assets/attach/ic_attach_picture.png` | `res/drawable-xhdpi/ic_attach_picture.png` | `667bc38d10d98b09c3a367378145f125fadb2826` |
| `assets/attach/ic_attach_location.png` | `res/drawable-xhdpi/ic_attach_location.png` | `5c926b45538c7a3fc56a7967424901b107960ed5` |
| `assets/attach/ic_attach_voicenote.png` | `res/drawable-xhdpi/ic_attach_voicenote.png` | `0490f714ddcbdc0ab177e8c5641b7866da808dd7` |
| `assets/attach/ic_attach_contacts.png` | `res/drawable-xhdpi/ic_attach_contacts.png` | `1b351b490e7546b08de3adc4ce875959fbd2db12` |
| `assets/attach/ic_attach_file.png` | `res/drawable-xhdpi/ic_attach_file.png` | `28d79d9441fa9131d23f359e61f5309926e3f213` |

The active web Attachment CSS also references the APK mdpi divider resource (assets/original-apk/res/drawable-mdpi/divider_attach_list.png, blob 7348d7f6eec58915a2883031734c82edbac78e65). These checks prove asset presence/provenance in the repository, not screenshot-level visual parity.


## Independent repository blob verification against source APK ZIP — 17 December 2026

The remaining full repository re-hash was completed without relying on the stored SHA-256 manifest values.

Method:
1. Read all 1,905 regular files under `res/` and `assets/` directly from `BBM_apkasli.zip`.
2. For each source file, calculate its Git blob SHA-1 using Git's object format: `SHA1("blob " + byte_length + NUL + file_bytes)`.
3. Read the recursive Git tree for preview commit `e19d1d1b252c3dbc37cd51b51658aaa71afb4308`.
4. Match each source path to its manifest destination path under `assets/original-apk/` and compare the locally calculated Git blob identity with the actual blob SHA recorded in that Git tree.
5. Cross-check the ordered path/blob set with independent aggregate checks (FNV-64, SHA-1 XOR, and SHA-1 sum).

Results:
- Source APK resource files checked: **1,905**
- Manifest destination paths found in the preview Git tree: **1,905**
- Missing destination paths: **0**
- Blob identity mismatches: **0**
- All aggregate checks matched between the local source-derived set and GitHub tree-derived set.

This verifies the current repository blobs against the original APK source bytes using Git's content-addressed blob identity. It is an independent verification from the import manifest's SHA-256 columns; it does not require downloading 1,905 files again because the Git tree records the content-addressed blob SHA for each destination path.

**Updated status:** raw APK asset provenance is complete for all 1,905 imported files. This does not verify which UI screens use each asset, nor screenshot-level visual fidelity. Those remain separate tasks.
