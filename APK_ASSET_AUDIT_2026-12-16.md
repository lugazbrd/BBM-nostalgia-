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
- `assets/inputbar/attach.png` — BELUM DIVERIFIKASI. Kandidat sumber berdasarkan nama/fungsi: `assets/original-apk/res/drawable-xhdpi/attach.png`; belum dibuktikan transformasi atau kesetaraan pixel.
- `assets/inputbar/edit_background_enabled.png` — BELUM DIVERIFIKASI. Kandidat sumber berdasarkan nama/fungsi: `assets/original-apk/res/drawable-xhdpi/edit_background_enabled.9.png`; belum dibuktikan transformasi atau kesetaraan pixel.
- `assets/inputbar/edit_background_selected.png` — BELUM DIVERIFIKASI. Kandidat sumber berdasarkan nama/fungsi: `assets/original-apk/res/drawable-xhdpi/edit_background_selected.9.png`; belum dibuktikan transformasi atau kesetaraan pixel.

### Batas verifikasi

- 125 hasil exact-byte di atas diverifikasi lewat identitas Git blob SHA di tree GitHub; ini memverifikasi isi file pada commit yang diperiksa.
- Tiga kandidat inputbar hanya pemetaan semantik sementara, bukan hasil exact-byte atau pixel comparison. Jangan mengganti file atau menyebutnya asli sebelum dibandingkan secara visual/pixel dengan sumber density yang tepat.
- Pemeriksaan ini tidak menyelesaikan re-hash independen seluruh 1.905 file terhadap ZIP APK asli. Tahap audit aset tetap **SEBAGIAN**.


### Pemeriksaan lanjutan tiga alias inputbar — 17 Desember 2026

Tiga alias diperiksa berdampingan dengan kandidat drawable xhdpi berdasarkan nama dan tampilan yang tersedia di GitHub:

| Alias web | Kandidat APK | Hasil |
|---|---|---|
| `assets/inputbar/attach.png` | `assets/original-apk/res/drawable-xhdpi/attach.png` | Tidak dapat dibuktikan identik. Render alias dari endpoint file tidak berhasil dibaca sebagai PNG valid dalam pemeriksaan ini; kandidat APK menampilkan ikon paperclip. **BELUM DIVERIFIKASI**. |
| `assets/inputbar/edit_background_enabled.png` | `assets/original-apk/res/drawable-xhdpi/edit_background_enabled.9.png` | Tidak byte-identik. Tampilan yang tersedia menunjukkan alias putih dengan garis tepi sangat tipis, kandidat APK adalah nine-patch abu-abu. Kesetaraan pixel setelah konversi belum dibuktikan. **BELUM DIVERIFIKASI**. |
| `assets/inputbar/edit_background_selected.png` | `assets/original-apk/res/drawable-xhdpi/edit_background_selected.9.png` | Tidak byte-identik. Tampilan yang tersedia menunjukkan keduanya sebagai bidang putih berbingkai biru, tetapi kesamaan pixel/ukuran/patch belum dibuktikan. **BELUM DIVERIFIKASI**. |

Tidak ada file alias yang diganti dalam pemeriksaan ini. Kandidat sumber di atas hanya kandidat berdasarkan nama dan konteks; belum boleh diperlakukan sebagai provenance final. Untuk menutup tiga temuan ini diperlukan inspeksi byte/pixel lokal pada file PNG asli serta verifikasi density/konversi nine-patch. Checklist tetap terbuka.


### Temuan teknis tambahan — validitas PNG dan density inputbar

Pemeriksaan struktur chunk PNG (bukan hanya preview visual) menemukan bukti lebih spesifik:

1. **`assets/inputbar/attach.png` bermasalah secara struktur PNG.** File berukuran 1.332 byte dan IHDR menyatakan 81×81, indexed-color 8-bit. Setelah chunk `tRNS`, byte berikutnya tidak membentuk urutan chunk PNG yang valid; parser membaca panjang chunk yang tidak masuk akal dan tidak menemukan urutan `IDAT`/`IEND` yang sah. GitHub image preview juga gagal membacanya. Kandidat APK `drawable-xhdpi/attach.png` valid, berukuran 1.356 byte, 81×81, indexed-color 8-bit, dan memiliki chunk `IDAT` serta `IEND`. Ukuran/dimensi/format cocok kuat dengan kandidat xhdpi, tetapi isi alias rusak sehingga tidak dapat dibuktikan pixel-identik. **Temuan: alias PNG tidak valid; kandidat sumber xhdpi sangat mungkin, namun perbaikan file belum dilakukan.**
2. **`edit_background_enabled.png`** berukuran 20×21. Kandidat mdpi nine-patch berukuran 22×23, tepat 2 piksel lebih besar pada masing-masing sumbu karena border nine-patch 1 px di setiap sisi. Kandidat xhdpi 45×47 tidak cocok dimensinya. Ini mendukung bahwa alias adalah hasil ekstraksi area konten dari `drawable-mdpi/edit_background_enabled.9.png`, bukan xhdpi. Pixel belum dibandingkan.
3. **`edit_background_selected.png`** berukuran 22×23. Kandidat mdpi nine-patch berukuran 24×25, tepat 2 piksel lebih besar pada masing-masing sumbu karena border nine-patch. Kandidat xhdpi 49×51 tidak cocok dimensinya. Ini mendukung bahwa alias berasal dari area konten `drawable-mdpi/edit_background_selected.9.png`. Pixel belum dibandingkan.

Kesimpulan revisi: dua background inputbar kemungkinan merupakan konversi nine-patch mdpi dengan border metadata dibuang; sebelumnya kandidat xhdpi terlalu cepat disebut sebagai kandidat. Ketiganya tetap tidak diklaim terverifikasi pixel-identik. File runtime tidak diubah karena tindakan update binary tidak tersedia melalui jalur GitHub text-file yang digunakan pada audit ini.


### Perbaikan alias attach — 17 Desember 2026

Alias `assets/inputbar/attach.png` dipulihkan dengan menyalin blob sumber secara langsung dari `assets/original-apk/res/drawable-xhdpi/attach.png`. Git blob SHA sumber dan hasil sama-sama `13bf16d337dc8ace8661b47775733c36da48d871`, sehingga pemulihan ini byte-identik dan menghilangkan PNG alias yang sebelumnya memiliki struktur chunk invalid. Dimensi tetap 81×81. Tidak dilakukan resize atau recompress.

Commit perbaikan: `2699abf38e9ed104892a45712887612e662f48a4`.

Dua background inputbar tidak diubah. Ukurannya mendukung kandidat mdpi setelah border nine-patch dibuang, tetapi kesetaraan pixel belum diverifikasi. Tetap **BELUM DIVERIFIKASI** dan perlu pemeriksaan konversi terpisah.
