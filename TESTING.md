# Tes dua akun di HP (maks 8 langkah)
Siapkan 2 akun (A dan B), dua HP / dua browser. Jalankan setelah deploy.
1. A dan B login. Cek tidak ada error / layar putih.
2. A tambah B lewat PIN. B terima undangan di tab Undangan.
3. A kirim teks + emoticon ke B. B menerima langsung tanpa refresh, saat B ada di tab lain.
4. A tekan PING. B: bunyi, getar, layar goyang, toast. Matikan di menu lalu ulang: harus senyap.
5. B buka chat. Status baca A berubah (R).
6. A edit, tarik pesan, beri reaksi, teruskan, cari kata (dialog baru muncul, bukan kotak browser).
7. Kirim lampiran kecil (gambar). Terbuka di sisi B.
8. Ganti mode BBM Original <-> Android, ulangi cek tampilan 360px.
Catat langkah yang gagal + screenshot.

Cek otomatis: `node scripts/check-project.mjs`.
Sudah diuji Claude: render 360px dengan Supabase tiruan (Ping/goyang/toast, dialog, reaksi, ganti mode, tanpa error JS). BELUM diuji ke Supabase asli.

## Fase 2 — delivered + realtime (5 langkah)
1. Deploy migrasi `0021_delivered_and_realtime.sql` ke Supabase; pastikan RPC dan empat tabel terdaftar di publication `supabase_realtime` tanpa mengubah RLS.
2. Login akun A dan B pada dua browser/HP; A kirim pesan ke B saat inbox B online, lalu cek kolom `delivered_at` terisi untuk pesan itu.
3. Pastikan pengirim melihat `S` awal, `D` setelah diterima inbox, dan `R` setelah penerima membuka chat; status bertransisi realtime tanpa refresh.
4. Buat/terima perubahan kontak, reaksi pesan, status/feed, dan keanggotaan grup dari akun lain; daftar/feed terkait saja yang refresh realtime.
5. Jalankan `node scripts/check-project.mjs`; cek service worker memakai cache `bbmate-v18`, lalu tes reload/offline dasar.
