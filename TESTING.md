# BBMate — checklist uji dua akun

**Tujuan:** uji alur nyata pada dua akun berbeda. Ini checklist pengujian, bukan klaim bahwa semua tes sudah lulus.

## Uji inti di dua HP / dua browser

1. **Login:** akun A dan B masuk. Pastikan tidak ada layar putih atau error JavaScript.
2. **Kontak:** A mencari PIN B dan mengirim permintaan; B menerima dari tab Undangan.
3. **Profil kontak:** dari tab Kontak, ketuk baris teman; dari tab Chat, ketuk tombol ⓘ pada baris atau tombol ⓘ di header chat. Pastikan nama, avatar, status, dan tombol Chat/PING tampil.
4. **Chat:** A kirim teks dan emotikon ke B. Pesan harus muncul realtime tanpa refresh.
5. **PING:** A kirim PING. B harus menerima pesan PING, bunyi asli, getar (jika didukung), animasi layar, dan toast. Coba juga saat chat B sedang terbuka dan saat B berada di tab lain.
6. **Pengaturan suara:** matikan suara dari menu B, kirim PING lagi, pastikan tidak ada suara. Aktifkan lagi dan tes ulang.
7. **Status pesan:** cek S (terkirim), D (diterima perangkat/inbox), dan R (dibaca) berubah sesuai alur.
8. **Aksi pesan:** edit, tarik, reaksi, salin, balas, teruskan, dan cari pesan.
9. **Lampiran:** kirim gambar kecil dan pesan suara; penerima harus bisa membuka/memutarnya.
10. **Grup:** buat grup, undang B, pastikan daftar anggota dan pesan grup tampil realtime.
11. **Tampilan:** ganti BBM Original / BBM Android dan cek lebar layar 360px; pastikan tidak ada tombol tertutup atau horizontal overflow.

Catat langkah yang gagal, perangkat/browser, waktu kejadian, dan screenshot. Jangan kirim data pribadi atau PIN akun ke laporan.

## Pemeriksaan otomatis dan database

- GitHub Actions menjalankan `node --check` untuk skrip, `scripts/check-project.mjs`, `scripts/check-bbm-assets.mjs`, dan `scripts/check-public-assets.mjs`.
- Pastikan migration parity dan bundle SQL tetap lulus setelah perubahan skema.
- Pastikan tabel yang memerlukan realtime terdaftar pada publication `supabase_realtime`.
- Service worker saat ini memakai cache `bbmate-v34`; setelah deploy baru, reload halaman dan pastikan aset versi terbaru dimuat.
- Pengujian CI/static **tidak menggantikan** uji dua akun di HP dan tidak membuktikan audio berjalan pada setiap browser.

## Status verifikasi terakhir

- Pemeriksaan GitHub Actions pada commit `4bffe3a` (static checks): lulus.
- RLS aktif pada tabel-tabel publik yang diaudit.
- Relasi foreign key `group_members` dan `group_messages` telah diverifikasi mengarah ke `chat_groups(id)`.
- Uji end-to-end dua akun di perangkat fisik: **belum dikonfirmasi**.
