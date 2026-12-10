# Deploy BBMate (Cloudflare Pages)

BBMate is a static site: no build command and no server-side runtime are required. Keep the GitHub repository **private**; Cloudflare Pages can connect to a private GitHub repository after you authorize the Cloudflare GitHub app.

## Cloudflare Pages settings

1. In Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Select the private repository `lugazbrd/bbm-rewind` and branch `main`.
3. Set **Framework preset** to **None**.
4. Leave **Build command** empty.
5. Set **Build output directory** to `.` (repository root, where `index.html` is located).
6. Deploy. Cloudflare Pages will serve `index.html` over HTTPS and apply the root `_headers` security rules.

Do not make the GitHub repository public just to deploy it. Do not add a Supabase `service_role` key anywhere in this frontend.

## Supabase Auth URL configuration

After Cloudflare gives you the production `*.pages.dev` URL:

1. Open Supabase Dashboard → Authentication → URL Configuration.
2. Set **Site URL** to the exact production URL, for example `https://your-project.pages.dev`.
3. Add the production URL and any intended custom domain to **Redirect URLs**. If you use Cloudflare preview deployments, add only the preview pattern you actually need.
4. Save. Test signup confirmation and password login using the production domain.

## Current project configuration

- `config.js` already contains this project's Supabase URL and public publishable key.
- The publishable key is intended for browser use; never substitute a secret or `service_role` key.
- The database is reported by the owner to be at migrations 0001–0016. Do not rerun SQL during deployment.
- Static checks do not prove live authentication, RLS, realtime, storage, or two-account behavior. Run those tests before inviting other users.

## Before public launch

- Confirm the production URL and Supabase Auth redirects.
- Test account creation, confirmation email, login, logout, contact request/acceptance, private chat, status visibility, groups, reactions, and private attachments with two accounts.
- Review Supabase email deliverability, rate limits, backups, abuse controls, and project billing/quotas.
- Keep the project marked as beta until the runtime and security checks pass.


## Fase uji vs rilis publik

**Fase uji:** situs boleh memakai aset asli untuk pengujian pribadi sesuai pernyataan izin pemilik. Disarankan membatasi akses (misalnya Cloudflare Access) dan jangan membuka deploy secara publik sebelum checklist berikut lulus.

**Checklist rilis publik — centang satu per satu:**

- [ ] Aset yang tidak diizinkan sudah diganti atau dihapus; jalankan `node scripts/check-public-assets.mjs --public`.
- [ ] Salinan bukti izin tanpa data pribadi tersimpan di `docs/permission/`.
- [ ] Tulisan “Independen, tidak berafiliasi dengan BlackBerry” tampil di aplikasi.
- [ ] Fase 3 keamanan selesai dan hasilnya diverifikasi.
- [ ] Leaked password protection aktif pada Supabase Auth.
- [ ] CAPTCHA aktif pada Supabase Auth.
- [ ] SMTP milik sendiri sudah dipasang dan diuji.
- [ ] Tes dengan 3 akun berbeda lulus, termasuk kontrol akses antar-akun.

Jangan menyatakan siap rilis publik sebelum semua item terpenuhi.
