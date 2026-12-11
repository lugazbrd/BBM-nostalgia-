# APK-to-Web UI Port Audit — 2026-12-10

Reference archive: `BBM 2.13.1.14(cara.my.id).zip.apk` supplied by the project owner.

## Work actually performed in this pass

- Materialized and re-checked the original APK archive: ZIP integrity is valid.
- Parsed Android binary XML layout chunks directly from the APK (without modifying the APK).
- Audited the current `feat/fase5-assets` Git tree and asset manifest.
- Corrected `assets/bbm/manifest.json` to version 6; mapped original BBM ping (`high_priority.wav`), notification (`bbm_notification.wav`) and message (`beep.ogg`) sounds separately, alongside original navigation, receipt, availability, avatar and emoticon resources.
- Replaced the synthetic ping fallback with direct playback of the extracted original high-priority ping audio; incoming ordinary messages now use the original notification sound.
- Loaded the original `res/raw/emoticons.json` map before opening the app, mapped all 200 text emoticon definitions to the original numbered PNG collection, and populated the picker with the original emoticon names.
- Loaded the original `res/raw/flags.json` token map and added message/composer rendering for flag tokens using native Unicode flags (a functional fallback, not the original flag PNG artwork).
- Fixed ping bubble state refresh, empty Updates state and one-line message timestamps; bumped the service-worker cache and corrected its handling of `../assets-reserve/` audio paths.
- Added regression checks for original sound slots, emoticon-map loading, and the affected chat UI behavior.
- Removed manifest entries for avatar variants that are not staged under the active web asset directory; no dangling manifest paths remain.
- Updated `.assetsignore` to expose the already-extracted `assets-reserve/bbm-all/res/` resource tree to static hosting while leaving its adjacent checksum/README excluded. The resource subtree is 4,563 files / 11,175,543 bytes in the current branch.

## Android hierarchy observed in compiled APK XML

- `activity_main.xml`: Android `DrawerLayout` root; vertical main container; toolbar include; content `FrameLayout`; hidden image; include; navigation `ListView`.
- `fragment_main_activity.xml`: vertical `LinearLayout`, custom `BbmTablayout` followed by `ViewPager`.
- `fragment_chats.xml`: `FrameLayout`, vertical content, several included states, `ListView`, and a `FloatingActionButton`.
- `fragment_contacts.xml`: vertical content with a `StickyGridHeadersGridView` and floating action button; not a simple flat list.
- `list_item_chat.xml`: horizontal row with multi-avatar widget, title/subtitle text and trailing state/time/status widgets.
- `view_private_chat_titlebar.xml`: horizontal title row with avatar and stacked title/status.
- `chat_bubble_text.xml`: horizontal message row with image and linkified message text.

## Web implementation observed (static source inspection)

- BBMate uses a top bar and responsive flex workspace with a 340px desktop sidebar.
- Contact rows are CSS-driven (minimum 65px); chat header is 62px; conversation background is `#dfe2e3`; web bubbles use 3px corners.
- The original skin currently has a charcoal header/tab treatment and selected blue accent. This is not a pixel-derived match to the APK yet.
- The web contacts implementation is list-oriented; APK contacts use a sticky-header grid. APK navigation is a custom tab layout + ViewPager inside a drawer-based activity.

## Verification / remaining gaps

- Manifest path validation: 20 slots, zero missing referenced files in the repository tree. GitHub Actions static checks passed on commit `5d98a78` (run #48593813779); later UI profile shortcut changes are being checked by the new workflow run.
- APK ZIP integrity: passed.
- No browser visual regression, screenshot overlay, Android runtime launch, or full end-to-end test was run in this pass.
- Exposing the extracted `res/` files makes the original drawable/layout/resource corpus addressable; it does **not** automatically wire every resource into the BBMate UI.
- A fresh recursive audit of the committed APK resource tree corrected an earlier inventory mistake: this APK resource tree does **not** contain 14 additional default-avatar JPGs, a 230-file country-flag PNG collection, or localized HTML help pages. It contains density variants of `default_avatar.png`, `confirmation_avatar.png`, avatar badges, four density variants of a generic Mixpanel flag icon, `res/raw/flags.json`, and `res/layout/help.xml` plus help drawer icons. The original flag-token map is integrated; country flags are rendered as Unicode emoji because no country-flag PNG pack was found in the extracted resource tree. The remaining task is to identify and wire useful individual UI resources, not to copy assets that are not present.
- Exact colors/dimensions still need resolution from `resources.arsc`/typed resource references and screenshot-level comparison before claiming pixel fidelity.
- The project owner confirmed permission to use the supplied original BBM assets for this project; this confirmation is recorded as project authorization, not as an independent legal verification.

**Conclusion:** original sound routing and the complete original text-emoticon mapping are now wired and statically checked. The full APK `assets/` namespace, all screens/behaviors, screenshot-level pixel comparison and browser/device end-to-end validation are still outstanding; this is not a completed port.
