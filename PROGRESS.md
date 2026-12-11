# BBMate — Progress / Recovery Notes

Last audited: 2026-12-11 (repository inspection via GitHub; live browser DevTools unavailable in this session).

## Current priority: unblock live boot screen

**No root cause confirmed yet.** The live site was reported to remain on the logo/title boot screen. This audit inspected repository source, but could not obtain the live page's DevTools console or Network panel. Do not label the cause as Supabase, cache, or deployment mismatch until runtime evidence is captured.

### Evidence checked
- Branch: `feat/fase5-assets`
- HEAD: [`c1b9cc4`](https://github.com/lugazbrd/bbm-rewind/commit/c1b9cc4ceb61f88f3992f8fe0765a2180d4a9058) — “Refresh cached BBMate home UI”.
- `index.html` includes Supabase JS CDN, QRCode, jsQR, `config.js`, then `app.js`; initial DOM is the boot logo/title.
- `config.js` defines `window.BBM_CONFIG` with Supabase URL and a publishable/anon key literal. It is **not** injected through Worker environment bindings in this checked source. A publishable/anon key is client-side by design; authorization must be enforced by RLS. Never replace it with a service-role secret.
- `app.js` installs window error/unhandled-rejection listeners before immediately destructuring `supabase` and calling `createClient(BBM_CONFIG.supabaseUrl, BBM_CONFIG.supabaseAnonKey, ...)`. Thus missing CDN global/config or malformed config can stop startup; capture the actual console/error panel before choosing a fix.
- `sw.js` cache name is `bbmate-v106`. For core shell files (HTML/CSS/JS/config), fetch is network-first and cache is fallback on network failure; activation removes older bbm/bbmate caches. This makes stale cache less likely while online, but does not rule out browser/site cache or a registration issue.
- Live DevTools Console and Network inspection could not be performed: connected Browser reports no originating browser context. No HTTP status for live `app.js` or runtime error has been verified.
- Cloudflare Worker deployment version 293 was previously observed, created 2026-12-10 20:50:13 UTC, but version metadata did not expose a Git SHA. Therefore whether version 293 contains commit `c1b9cc4` remains **unproven**.

## Required next diagnostic sequence
1. Open live URL in a browser with DevTools (or remote debugging): preserve log, disable cache, hard reload.
2. Record Console errors and Network statuses for `index.html`, `app.js`, `config.js`, Supabase CDN and asset manifest; inspect response bodies/content types, not just status.
3. Confirm script order and whether `window.supabase` and `window.BBM_CONFIG` exist before app initialization; inspect Supabase client initialization/auth errors separately from shell rendering.
4. Test once with service worker bypassed; inspect Application > Service Workers and Cache Storage. Unregister only in test browser, then reload. Do not modify production cache behavior without evidence.
5. Correlate deployed Worker version to source. Add an explicit build/deploy SHA marker to response metadata or a generated public build-info file, then verify it on each deployment. Do not claim version 293 equals c1b9cc4 absent proof.

## Feature/UI status (repository evidence; not percentage)
Legend: **Full** = implementation exists with verified end-to-end acceptance; **UI-only** = visual or partial implementation; **Belum** = no evidence of completion. No area below has been browser-acceptance-tested in this audit.

| Area | Status | Evidence / caveat |
|---|---|---|
| Main shell/navigation | UI-only | Android 2013 skin and shell styling/source assets exist; live rendering is currently reported broken. |
| Chats/conversation/composer | UI-only | Large app implementation contains chat, composer, message actions and realtime handlers; no live E2E verified. |
| Contacts/friendships | UI-only | Implemented handlers/views exist; no live acceptance. |
| Groups/group hub | UI-only | Existing group screens/data flows documented; upload/read E2E not verified here. |
| Updates/feeds/invites | UI-only | Tabs/views and event handlers present; no live acceptance. |
| Profile/settings/blocked contacts | UI-only | Code/docs indicate screens and block management; no live acceptance. |
| Emoticons/assets catalog | UI-only | Source resource inventory/import and manifest/catalog exist; inventory/preview coverage is not parity or full port acceptance. |
| Voice/audio/PING | UI-only | Composer controls/audio handling present; device/browser behavior not verified. |
| Supabase auth/data/realtime | UI-only | Client initialization and calls exist; deployment config/RLS and live E2E not verified. |
| Deployment provenance | Belum | Worker version 293 not linked cryptographically/explicitly to Git SHA. |
| Runtime boot diagnosis | Belum | Need live console/network evidence; root cause unknown. |

## Latest commit / deployment
- Git branch latest commit: [c1b9cc4](https://github.com/lugazbrd/bbm-rewind/commit/c1b9cc4ceb61f88f3992f8fe0765a2180d4a9058)
- Cloudflare Worker: `bbmate`; observed version 293 (source SHA association not verified).
- Live site: https://bbmate.lugas-firdaus01.workers.dev/

## Do not change without explicit permission
- Supabase schema/migrations, policies, tables, or destructive data operations.
- Production domain, Worker name/routes, or deployment target.
- Supabase service-role secrets; never expose them client-side.
- Do not resume porting additional screens/features until live app shell renders and the boot failure is diagnosed.


# CORE-only pass (2026-12-11)

Scope locked per owner instruction: **Chat, PIN, Profile, Status, Emoticon only.** Groups/Feed/Block/other non-core features are frozen placeholders; do not modify them in this pass.

## Required visual acceptance checklist
Status values are deliberately conservative. Source code/resource inventory was inspected; no live browser render or Android-vs-web screenshot comparison was available in this session. Therefore none is marked “Ketes & sesuai referensi”.

| Item | Status | Current evidence / difference assessment |
|---|---|---|
| Chat list | Dikerjakan, belum ketes | App code includes chat-list rendering and recent-chat refresh; imported BBM source resources exist. Need actual rendered screenshot and side-by-side comparison of avatar/name/preview/time/unread, colors/text/dividers. Differences not yet measured. |
| Chat room | Dikerjakan, belum ketes | Code contains conversation draw/message handlers and composer controls. Need screenshot compare for bubble shape/color/alignment/time/receipts, bottom composer and header. Pixel/spacing parity not verified. |
| PIN/profile PIN display | Dikerjakan, belum ketes | PIN/profile functionality is present in project scope/source docs; must locate/verify exact rendered PIN and copy/share/add-contact flow. Direct test not performed. |
| Add contact by PIN | Dikerjakan, belum ketes | No live interaction test evidence captured; input/search result and error/empty states need screenshots. |
| Profile | Dikerjakan, belum ketes | Profile screen implementation is referenced in app/audit; layout, avatar, display name, PIN/status and edit flow require live test and comparison. |
| Status | Dikerjakan, belum ketes | Status/feed code and status-post realtime handlers exist; create/update display and propagation to chat list remain unverified in live app. |
| Emoticon picker | Dikerjakan, belum ketes | BBM emoticon IDs/resource mappings and picker-related code are present. Grid geometry and source glyph fidelity need rendered comparison. |
| Emoticon send/render | Dikerjakan, belum ketes | Token/map and message rendering implementation exist; send round-trip, persistence and display in bubble not tested end-to-end. |

## Screenshot evidence ledger
- **Current implementation screenshots:** none captured in this session; live Browser tool is unavailable without originating browser context. Do not substitute a code read for screenshot evidence.
- **Original BBM reference screenshots:** no standalone screen capture files were confirmed during this audit. Repository has imported original Android drawable/layout resources and catalog/preview documentation; those are source references, not automatically equivalent to a full screenshot. A widget preview asset exists in the APK resource inventory, but it is not a verified screenshot for each checklist screen.
- **Comparison result:** not assessed. No item can be called “sama persis” or accepted.

## Session action / next
- Scope restriction recorded; only core UI will be addressed next.
- To produce required render screenshots, launch the deployed app in an available browser/device and capture actual screens. Until browser runtime access is restored, work is source audit only and must be labeled **belum ketes langsung**.
- No schema, migration, domain, deployment target, or non-core feature changes authorized.
