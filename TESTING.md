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
