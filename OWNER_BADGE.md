# Badge pemilik dan pertemanan otomatis

BBM Nostalgia menyediakan centang biru khusus pemilik proyek, **Lugas Firdaus**. Ini penanda internal proyek, bukan verifikasi resmi BlackBerry. Badge tidak boleh dapat diaktifkan sendiri oleh pengguna biasa.

## Status yang sudah diperiksa

- Kolom `profiles.is_verified` dan trigger proteksi perubahan badge tersedia di database aktif.
- Pemeriksaan read-only terakhir menemukan **1 profil terverifikasi dari 2 profil**.
- Frontend menampilkan badge pada profil sendiri, daftar kontak, dan header chat.
- Frontend mendengarkan perubahan tabel `friendships` melalui Supabase Realtime agar daftar kontak kedua sisi diperbarui otomatis.

## Auto-friend pemilik

Migrasi `supabase/migrations/0022_owner_auto_friendship.sql` sudah disiapkan. Migrasi ini menggunakan satu-satunya profil dengan `is_verified = true` sebagai pemilik—jadi tidak perlu menebak atau menaruh UUID pemilik di JavaScript.

Saat migrasi diterapkan:
- Setiap akun baru otomatis menjadi kontak accepted dengan pemilik.
- Pemilik juga melihat akun baru sebagai kontak melalui relasi yang sama.
- Akun lama di-backfill saat migrasi dijalankan.
- Relasi yang sudah berstatus blocked tidak dibuka otomatis.
- Perubahan relasi dikirim melalui Supabase Realtime.

**Belum aktif di database produksi:** pemeriksaan migration registry terakhir belum menemukan migrasi auto-friend 0022 dan tabel/trigger terkait belum dibuat. Jangan menyatakan auto-friend sudah aktif sebelum migrasi diterapkan dan diuji dengan dua akun.

## Cara aktivasi

1. Pastikan hanya akun pemilik yang memiliki `is_verified = true` (pemeriksaan terakhir menunjukkan satu profil).
2. Cocokkan migration history Supabase dengan dokumen roadmap.
3. Terapkan migrasi 0022 satu kali melalui jalur migrasi yang benar.
4. Uji akun baru dan akun pemilik secara bersamaan: keduanya harus saling melihat sebagai kontak tanpa refresh manual.

Jangan menjalankan migrasi ulang, jangan mengubah data produksi secara manual tanpa pemeriksaan, dan jangan memasukkan UUID, service-role key, atau secret ke JavaScript/frontend.
