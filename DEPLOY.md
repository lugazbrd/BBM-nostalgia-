> **CATATAN OPERASIONAL, BUKAN IZIN DEPLOY.**  
> URL dan commit deployment yang disebut di bawah adalah riwayat, bukan jaminan preview terbaru. Jangan deploy, mengubah Auth URL, billing, atau konfigurasi Cloudflare/Supabase tanpa instruksi eksplisit pemilik. Aturan aktif ada di `PROJECT_SOURCE_OF_TRUTH.md`.

# Deploy BBM Nostalgia (Cloudflare Pages)

BBM Nostalgia is a static site. The Cloudflare Pages project `bbm-nostalgia-preview` is connected to the **public** GitHub repository `lugazbrd/BBM-nostalgia-`. The repository is public by deliberate owner decision dated 18 December 2026, primarily to use the free GitHub Actions allowance for public repositories rather than the monthly included-minutes quota that applied while the repository was private. This is an intentional visibility decision, not an accidental exposure. The preview branch is `preview/bbm-original-ui-fixes`; pushes to that branch are deployed automatically as Pages preview deployments.

The site has no build step:

- Framework preset: **None**
- Build command: leave empty
- Build output directory: `.` (repository root containing `index.html`)

Cloudflare applies the root `_headers` file when serving the deployment. The GitHub repository is intentionally public (owner decision, 18 December 2026); do not reverse this decision based on older notes. Never add a Supabase secret or `service_role` key to the frontend.

The deployment for commit `ede084bf9079851a749a8549699b3e71e943fd80` was reported successful by the Cloudflare Pages check:

- Commit-specific preview: https://6d99625d.bbm-nostalgia-preview.pages.dev
- Pages project: `bbm-nostalgia-preview`

Commit-specific preview URLs change on subsequent deployments. Use the latest **Cloudflare Pages** check on the preview branch for the current deployment URL.

## Supabase Auth URL configuration

After configuring a production deployment and receiving its `*.pages.dev` URL:

1. Open Supabase Dashboard → Authentication → URL Configuration.
2. Set **Site URL** to the exact production URL.
3. Add the production URL and any intended custom domain to **Redirect URLs**. Add the preview URL pattern only if preview authentication flows need to be tested.
4. Save. Test signup confirmation and password login using the production domain.

## Current Supabase configuration

- `config.js` already contains this project's Supabase URL and public publishable key.
- The publishable key is intended for browser use; never substitute a secret or `service_role` key.
- Live migration history records 0017, 0018, and 0020–0023. Migration 0019 is absent from the history table, but its hardening effects are visible in active function configuration. Do not rerun any migration or `BBMate_ALL_IN_ONE.sql` on the active database. No live SQL was executed during the latest audit.
- Static checks do not prove live authentication, RLS, realtime, storage, or two-account behavior. Run those tests before inviting other users.

## Before public launch

- Confirm the production URL and Supabase Auth redirects.
- Test account creation, confirmation email, login, logout, contact request/acceptance, private chat, status visibility, groups, reactions, and private attachments with two accounts.
- Review Supabase email deliverability, rate limits, backups, abuse controls, and project billing/quotas.
- Keep the project marked as beta until the runtime and security checks pass.
