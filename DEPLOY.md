# Deploy BBM Nostalgia Web

BBM Nostalgia Web adalah static single-page app. Source yang benar adalah repository **lugazbrd/BBM-nostalgia-**, branch `main`.

## Status konfigurasi deployment yang ditemukan

Cloudflare Pages project `bbm-nostalgia-preview` sebelumnya tercatat masih terhubung ke repository **lugazbrd/bbm-rewind**, dengan build command `npm run build` dan output `dist`. Itu bukan source repository web yang sedang diaudit. Jangan menganggap deployment tersebut otomatis memuat perubahan dari `BBM-nostalgia-`.

## Konfigurasi yang sesuai untuk repository ini

- Git repository: `lugazbrd/BBM-nostalgia-`
- Branch: `main`
- Framework preset: `None`
- Build command: kosong (tidak perlu build)
- Build output directory: `/` (root repository; berisi `index.html`)
- Environment secrets: tidak ada yang diperlukan untuk build statis.

Jika project Pages lama tetap digunakan, ubah koneksi repository dan build settings melalui dashboard/konfigurasi Pages sebelum menyatakan deployment sesuai. Jangan membuat project berbayar atau mengaktifkan billing.

## Supabase Auth

Setelah URL HTTPS production diketahui:
1. Buka Supabase Dashboard → Authentication → URL Configuration.
2. Atur Site URL ke URL production yang benar.
3. Tambahkan URL production ke Redirect URLs.
4. Uji signup, konfirmasi email, login, dan reset password.

## Keamanan dan batas biaya

- `config.js` hanya boleh berisi URL Supabase dan publishable/anon key.
- Jangan pernah memasukkan `service_role` key, password, atau secret ke frontend/repository.
- Gunakan HTTPS.
- Target biaya Rp0. Jangan mengaktifkan billing atau layanan berbayar.
- Static checks tidak membuktikan autentikasi, RLS, Realtime, Storage, atau grup bekerja di production. Uji dengan dua akun sebelum membuka layanan untuk umum.
