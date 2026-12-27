# Owner verified badge

BBMate reserves the blue verified check for its project owner/author, Lugas Firdaus.

- The badge is a project-owner identity marker, not an official BlackBerry verification or endorsement.
- It is separate from optional supporter/donor recognition.
- Users cannot self-assign the badge through the client.
- Apply `supabase/migrations/0002_owner_verified_badge.sql` in the Supabase SQL Editor.
- After the owner's account has been registered, find its Auth user UUID in Supabase Dashboard > Authentication > Users, then run the owner activation SQL included at the bottom of that migration.

The owner UUID is intentionally not guessed or hard-coded before the owner account exists.


## Status implementasi — 22 Desember 2026

**BELUM SELESAI pada runtime web.** Migration di atas hanya menyiapkan kolom dan proteksi perubahan; audit source branch menunjukkan `bbm.js` belum membaca `profiles.is_verified` dan belum merender badge secara fungsional. Elemen kosong `.bbm-slidemenu-header-badge` bukan implementasi terverifikasi.

Langkah yang masih diperlukan setelah pass UI inti:
- Ambil `is_verified` pada query profil yang relevan.
- Render tanda centang biru hanya saat field benar-benar true, pada posisi yang dibuktikan dari UI owner profile/drawer.
- Pastikan user biasa tidak dapat mengubah field lewat client/API/RLS.
- Aktifkan hanya untuk UUID akun owner yang sudah dikonfirmasi; jangan menebak UUID.
- Uji dua akun dan pastikan badge tidak muncul pada akun lain.

Belum ada perubahan database atau aktivasi owner pada audit 22 Desember 2026. Jangan menyatakan badge sudah aktif sampai implementasi runtime, proteksi backend, dan pengujian terverifikasi.
