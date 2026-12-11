# BBM Android 2013 UI Fidelity Specification

Status: reference research and implementation requirements; no claim of pixel-identical completion.

## Authoritative target

The target is the first public BBM for Android generation, released in October 2013 (initial public build commonly identified as 1.0.0.70), with the early BB10-inspired Android interface. Do not mix it with the June/July 2015 Android Material Design redesign or later BBM 2.13-era styling.

The supplied owner-authorized archive `BBM 2.13.1.14(cara.my.id).zip.apk` is useful as a source of authentic BBM resources, but it is a later build and cannot alone establish the exact 2013 layout, dimensions, colors, or screen behavior.

## Reference findings

- The 2013 Android client used a BB10-influenced layout with side panels/drawers and bottom navigation. The main navigation exposed Chats, Contacts, and Groups; Updates/Feeds and Invites were reached through the side navigation.
- The existing BBMate web shell instead uses a conventional top app bar, a fixed 340px sidebar, a flat contact list, and a desktop-style split chat panel. That is a structural mismatch, not just a palette mismatch.
- The supplied later APK audit found a DrawerLayout activity, custom tab layout + ViewPager, chat ListView, contact StickyGridHeadersGridView, multi-avatar chat rows, and original BBM resources. Those are valuable clues, but the later APK hierarchy must not be treated as proof of the exact 2013 build.
- 2015 BBM Android was redesigned around Google Material Design. This later design is explicitly out of scope for the 2013 target.

## Required reconstruction

1. Build a portrait-first single-screen mobile app frame matching the 2013 Android client, not a desktop messenger squeezed into a phone.
2. Reconstruct the bottom navigation and side drawers from the early interface, including their actual ordering, icons, labels, active states, and slide behavior.
3. Reconstruct the 2013 home/chat/contact/group/feed/invite screens separately. Contacts must not remain a generic chat-style list if the original screen uses grouped/grid presentation.
4. Reconstruct the profile header, chat title bar, message rows/bubbles, timestamps, delivery/read indicators, composer, attachment/emoticon affordances, menus, and dialogs against dated original screenshots and the original APK resources.
5. Use original supplied BBM assets wherever they match the target version. For missing version-specific assets, locate an original 2013/2014 build or trustworthy contemporaneous screenshots; do not fabricate substitutes and label them original.
6. Keep BBMate's existing backend, account, PIN, friend, realtime, PING, group, status, attachment, and moderation functionality. UI work must not silently remove features or change database behavior.
7. Use a screen-by-screen reference board and screenshot overlays at a fixed Android viewport (start with 360x640 CSS px); document measured dimensions, colors, typography, and asset file paths.
8. Verify the responsive result at the user's 360px-wide phone viewport, then test all existing actions. A static visual mockup is not a completion criterion.

## Research sources

- BlackBerry official launch announcement, September 18, 2013: https://www.sec.gov/Archives/edgar/data/1070235/000107023513000100/pr091813b.htm
- ANTARA, BBM Android release, October 22, 2013: https://www.antaranews.com/berita/401472/bbm-untuk-android-sudah-tersedia-di-google-play
- News.Wirefly, September 2, 2013 early Android demo and bottom navigation / side panels: https://news.wirefly.com/2013/09/02/blackberry-messenger-for-android-shown-off-in-lengthy-video-demo
- agoey's contemporaneous Android UI walkthrough, October 24, 2013: https://agoey.wordpress.com/2013/10/24/kupas-tuntas-bbm-for-android-bagian-dua-antar-muka-bbm/
- detikINET, September 9, 2013 leaked early Android interface: https://inet.detik.com/consumer/d-2352854/ini-aksi-blackberry-messenger-di-android
- TechTree, June 2, 2015 Material Design beta coverage (used to identify and exclude the later generation): https://www.techtree.com/content/news/9095/bbm-android-big-material-design-update.html
- GSMArena, June 26, 2015 Material Design redesign: https://blog.gsmarena.com/bbm-android-update-comes-material-design-new-private-chat-feature/

## Version-specific asset acquisition

- Existing owner-provided BBM 2.13.1.14 archive is authorized for this project and already staged in `assets-reserve/bbm-all/res/`.
- Research identified the first public Android build as BBM 1.0.0.70. A contemporaneous October 2013 post records a mirror URL, but the binary could not be retrieved from the current execution environment during this research pass. Do not mark it acquired.
- Continue looking for a trustworthy archived copy of 1.0.0.70 (or 1.0.0.72) and compare its drawable/layout/value resources against the supplied later APK.
- Treat third-party APKs as untrusted input: inspect archive integrity, package ID, version metadata, signing certificate, and contents before extracting assets. Never install or execute the APK.
- Preserve source attribution and keep a manifest mapping every reused asset to its archive path and source version.

## Current known gap

No screenshot-level pixel comparison, no verified 2013 APK resource extraction, and no device/browser visual acceptance test have yet been completed. The current UI must not be described as identical until those checks pass.
