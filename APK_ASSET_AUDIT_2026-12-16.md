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