> **DAFTAR GAP ASET AKTIF.**  
> Status paling mutakhir dan bukti pemeriksaan ada di `APK_ASSET_AUDIT_2026-12-16.md`. Angka import-time di bawah bukan jumlah file yang saat ini hilang. Ikuti `PROJECT_SOURCE_OF_TRUTH.md` untuk urutan kerja.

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
- The source APK archive includes `classes.dex` and `resources.arsc`; DEX is available for source audit even though it is not imported into the repository's `assets/original-apk/` resource folder. The AttachActivity list and its click paths have now been mapped; see `APK_SOURCE_AUDIT.md`.
- Continue the remaining independent byte re-hash of all 1,905 repository destinations against the source ZIP. Do not treat the import manifest alone as a fresh re-hash.
- Do not generate substitute icons, audio, layouts, or other resources. Do not rewrite protected backend/auth files during resource import.
- Do not change login, emoticons, group placeholder policy, or mark APK asset import complete until full source-to-repository verification passes.
- Web runtime visual verification remains separate from resource import verification.


## Verification update — 16 December 2026

See [APK_ASSET_AUDIT_2026-12-16.md](APK_ASSET_AUDIT_2026-12-16.md) for the current evidence and remaining checks.

- The original `BBM_apkasli.zip` SHA-256 was independently recomputed as `c30480eb9371e05a54823fa33acb2461aa8ae6cd0e999dcc3931dbd6cd27093b`.
- The supplied `BBM_original_APK_assets_pack.zip` was compared directly against the APK: all 1,905 `res/` and `assets/` files match byte-for-byte; no missing, extra, or differing files.
- Current branch tree contains every one of the 1,905 destination paths listed in `assets/original-apk/IMPORT_SHA256SUMS.csv`. All manifest source/destination SHA-256 fields are equal. The manifest's `missing/replaced/matched` labels are historical import-time classifications, not current missing-path counts.
- Representative current GitHub web aliases were directly fetched and compared against their corresponding `assets/original-apk/` copies. Four aliases passed exact-byte checks; raw source archive re-hashing remains pending.
- A real alias mismatch was found: `assets/ping/ic_item_message_ping.png` was not the same bytes as the APK drawable. It has now been replaced from `assets/original-apk/res/drawable-xhdpi/ic_item_message_ping.png` in commit `309e0f7c93c7546d1d3b938f1f9719535625a453`; read-back confirms exact identity.
- Full independent re-hashing of all 1,905 current repository destination files is still pending. The manifest is evidence but is not described as a fresh independent re-hash.
- The 130 non-Markdown web-facing alias files outside `assets/original-apk/` still need complete source mapping or conversion documentation. Do not treat all aliases as authentic solely because raw APK files exist in the repository.

**Current state:** raw source archive extraction is verified; repository import inventory is present and manifest-consistent; alias audit remains partial. Do not mark Asset Audit fully complete yet.


## Koreksi status terbaru — 22 Desember 2026

Pernyataan historis pada bagian awal yang menyebut re-hash independen 1.905 file masih pending sudah **superseded**. `PROJECT_SOURCE_OF_TRUTH.md` dan `APK_ASSET_AUDIT_2026-12-16.md` mencatat re-hash independen 1.905 Git blob terhadap byte ZIP sumber selesai: 1.905 cocok, 0 hilang, 0 mismatch.

Status import file mentah tidak sama dengan status pemakaian runtime atau parity visual. Fokus yang masih terbuka sekarang adalah pemetaan UI, penggunaan aset yang tepat pada runtime, dan screenshot/fungsi APK-browser. Ikuti dokumen sumber kebenaran untuk status terbaru.
