# Deploy BBMate — Cloudflare Workers Static Assets

## Hosting yang sedang dipakai

BBMate saat ini berjalan sebagai **Cloudflare Worker `bbmate` dengan Workers Static Assets**, bukan Cloudflare Pages. URL uji yang aktif:

- https://bbmate.lugas-firdaus01.workers.dev/

Konfigurasi Worker yang terakhir diperiksa: static assets dilayani langsung (`serve_directly`), base path `/`, tanpa service binding. Repository GitHub tetap private. Jangan membuat project Pages baru untuk menggantikan Worker yang sudah aktif.

## Cara menerbitkan pembaruan

1. Gunakan lingkungan deployment Cloudflare yang sudah memiliki akses ke akun dan Worker `bbmate`.
2. Deploy isi repository dari root sebagai **Workers Static Assets**. Jangan menjalankan build command; `index.html` berada di root.
3. Pastikan aturan `.assetsignore` ikut dipakai. Jangan menghapus aturan yang mengecualikan file arsip, SQL, skrip internal, dan file lokal. Dua file suara asli yang direferensikan manifest memang di-allowlist secara eksplisit.
4. Jangan mengubah binding atau database hanya untuk menerbitkan file statis. Worker saat ini tidak memerlukan service binding.
5. Setelah deploy, pastikan deployment baru melayani 100% traffic sebelum menyebutnya live.

## Pemeriksaan setelah deploy

Buka URL Worker dan periksa:

- `/` — halaman utama tampil.
- `/assets/bbm/manifest.json` — manifest aset termuat dan versi yang diharapkan muncul.
- `/assets-reserve/bbm-all/res/raw/high_priority.wav` — aset suara PING tersedia.
- `/assets-reserve/bbm-all/res/raw/beep.ogg` — aset suara notifikasi/pesan tersedia.
- `/app.js`, `/style.css`, dan `/sw.js` — file aplikasi termuat tanpa 404.

Lalu jalankan checklist dua akun di `TESTING.md`. Pemeriksaan GitHub Actions hanya membuktikan pemeriksaan statis; itu bukan pengganti tes audio, realtime, storage, dan UI pada HP.

## Supabase Auth

Di Supabase Dashboard → Authentication → URL Configuration:

- Site URL: `https://bbmate.lugas-firdaus01.workers.dev`
- Redirect URLs: tambahkan URL Worker tersebut dan URL callback yang benar-benar digunakan aplikasi.

`config.js` berisi Supabase URL dan publishable key untuk browser. Jangan pernah memasukkan `service_role` atau secret key ke frontend.

## Database aktif

Database live telah diverifikasi memiliki kolom `profiles.avatar_url`, `profiles.status_text`, `messages.delivered_at`, RPC delivery/read receipt, dan foreign key `group_members.group_id` serta `group_messages.group_id` ke `chat_groups(id)`. Migrasi 0021 dan 0022 sudah diterapkan. **Jangan jalankan `BBMate_ALL_IN_ONE.sql`, `NEXT_0021.sql`, atau `NEXT_0022.sql` lagi pada database aktif.** Untuk perubahan selanjutnya, periksa migration history dan skema aktual terlebih dahulu.

## Uji pribadi vs rilis publik

Untuk penggunaan nostalgia pribadi, uji dengan akun yang dikenal dan jangan masukkan data sensitif. Sebelum membuka akses publik:

- Jalankan `node scripts/check-public-assets.mjs --public`.
- Lengkapi izin untuk setiap aset yang dipublikasikan; izin pemilik proyek untuk memakai file yang diunggah tidak otomatis menjadi bukti hak publikasi atas semua aset pihak ketiga.
- Pastikan disclaimer independen tampil.
- Audit Supabase Auth, CAPTCHA, rate limit, RLS, backup, dan penyalahgunaan.
- Luluskan tes dengan sedikitnya tiga akun berbeda.

Jangan menyatakan siap rilis publik sebelum semua pemeriksaan tersebut lulus.
