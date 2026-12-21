# Audit referensi BBM — BBM Nostalgia Web

**Tujuan:** memeriksa implementasi web terhadap pengalaman BBM klasik, terutama BBM Android generasi awal. Dokumen ini membedakan bukti source code dari hasil uji runtime dan hasil inspeksi visual. Source code saja tidak membuktikan bahwa fitur bekerja di perangkat.

## Sumber referensi yang tersedia

- APK BBM Android 2013 asli: repo `lugazbrd/BBM-Nostalgia-Android`, file `original/BBM_apkasli.apk`.
- Audit DEX/service-layer yang sudah ada: `docs/DEX_SERVICE_LAYER_AUDIT.md` pada repo Android.
- Panduan pengguna BBM Android 1.0 (2013): https://techcrunch.com/wp-content/uploads/2013/08/bbm_for_android-1-0_user_guide-beta.pdf
- Pengumuman resmi BBM lintas platform 2013: https://www.sec.gov/Archives/edgar/data/1070235/000107023513000120/pr102213.htm

**Batas bukti saat ini:** audit DEX memeriksa struktur bytecode dan titik integrasi layanan. Itu bukan audit screenshot, bukan ekstraksi seluruh resource visual, dan bukan pembuktian bahwa aset APK sudah dipakai oleh web. File APK memang tersedia di repository, tetapi audit visual layar-per-layar, inventaris gambar/font/suara, dan pencocokan warna/ukuran belum selesai. Karena itu tidak ada klaim bahwa web sudah identik dengan APK.

## Dua mode UI

| Mode | Target referensi | Status |
|---|---|---|
| BBM Original | Antarmuka BBM klasik pada perangkat BlackBerry | Mode presentasi web tersedia; kesetiaan visual belum diverifikasi terhadap perangkat/OS asli. |
| BBM Original Android | BBM Android generasi awal (sekitar 2013) | Mode presentasi web tersedia; belum terbukti pixel-accurate terhadap APK. |

Kedua mode wajib berbagi akun, PIN, kontak, pesan, grup, dan backend. Mengganti mode tidak boleh menggandakan data, mengubah izin, atau menghapus sesi.

## Pemeriksaan database aktif (read-only)

Pemeriksaan terakhir menemukan:
- 2 profil terdaftar; 1 profil memiliki `is_verified = true`.
- `chat_groups`, `group_members`, dan `group_messages` masing-masing masih 0 baris. Ini menjelaskan mengapa tab Grup tampak kosong; belum ada grup nyata untuk ditampilkan.
- Kebijakan RLS untuk create/read/update/delete grup, membership, dan group messages memang ada. Ada dua policy SELECT pada `group_members`, yang perlu dirapikan setelah uji kompatibilitas.
- Tabel `friendships` sudah berada di publication `supabase_realtime`.
- Supabase Advisor: tidak ada temuan critical saat pemeriksaan. Masih ada warning: leaked-password protection nonaktif, 31 RLS init-plan, 9 SECURITY DEFINER callable oleh authenticated, dan 2 policy permissive ganda.

Pemeriksaan ini tidak membuat akun, grup, pesan, atau mengubah database.

## Audit fitur dari source web saat ini

| Area | Yang terlihat di source | Kekurangan / status bukti |
|---|---|---|
| Akun | Supabase email/password, daftar, masuk, keluar, reset password | Belum diuji end-to-end pada deployment. |
| Profil | Nama, avatar, status Available/Busy, pesan pribadi, PIN dari RPC | Belum ada layar profil kontak selengkap BBM; barcode/QR PIN belum ada. |
| Badge pemilik | Kolom `profiles.is_verified` dan tampilan check di profil sendiri | Aktivasi masih memerlukan UUID pemilik; tampilan check pada seluruh konteks kontak perlu diperiksa. |
| Kontak | Lookup email/PIN, permintaan masuk/keluar, terima permintaan | Belum ada QR/NFC, kategori, nama lokal, blokir/hapus kontak lengkap, atau rate limit lookup. |
| Chat pribadi | Realtime, history paging, salin, balas, teruskan, edit, tarik, reaksi, lampiran privat | Indikator delivered/read dan reconnect perlu diuji; belum ada typing indicator, voice note, kamera, atau media sharing lengkap. |
| Ping | Pesan khusus dan getar/toast saat chat terbuka | Bukan alarm native; perilaku browser saat tab di latar perlu diuji. |
| Emotikon | 20 emotikon vektor buatan proyek dan AutoText | Bukan resource emotikon asli APK. Pemetaan glyph, animasi, dan suara belum diaudit. |
| Grup | Buat grup, keanggotaan, chat realtime, undang/tambah anggota via RPC | Kode fungsi ada, jadi bukan sekadar tab kosong. Namun UI masih minimal: belum ada roster anggota, pengaturan grup, foto grup, kontrol admin lengkap, persetujuan undangan, album, kalender, atau daftar bersama. Belum lulus uji multi-akun. |
| Update | Status teks dengan masa 24 jam | Belum ada feed perubahan foto/profil seperti beberapa versi BBM; belum ada media status. |
| Pengaturan | Menu Pengaturan dengan pilihan mode UI dan preferensi ingat sesi; edit profil terpisah | Dua kontrol tersebut sekarang punya handler dan perubahan langsung diterapkan. Belum mencakup seluruh opsi pengaturan APK asli (suara/notifikasi, privasi lanjutan, dan lain-lain); perlu dibandingkan setelah resource APK diekstrak. |
| Audio | Tidak ditemukan alur pemutaran/perekaman suara BBM pada source web yang diperiksa | Belum ada sound pack asli yang diekstrak atau dipetakan. |
| PWA | Manifest dan service worker | Tidak sama dengan aplikasi native; uji installability/offline perlu dilakukan. |

## Audit aset dan visual — belum selesai

Komponen berikut **belum boleh dianggap cocok** sebelum dibandingkan langsung dengan resource APK dan screenshot dari versi asli:

1. Logo aplikasi, ikon launcher, ikon tab, ikon status, avatar default.
2. Palet warna per layar dan state (normal, dipilih, ditekan, tidak tersedia, unread).
3. Tipografi, ukuran font, ketebalan, line-height, dan pemenggalan teks.
4. Tinggi bar atas, tab, baris kontak, avatar, jarak antar elemen, padding, dan batas panel.
5. Header chat, bubble masuk/keluar, timestamp, indikator D/R, composer, tombol lampiran, dan posisi emotikon.
6. Tampilan profil, PIN, barcode, menu konteks, dialog, halaman grup, dan halaman update.
7. Resource suara: notifikasi pesan, Ping, nada interaksi, dan perilaku mute/volume.
8. Resource gambar: emotikon, ikon, wallpaper/background, serta variasi density/resolusi.

**Temuan konkret dari source sekarang:** `icons/bbmate.svg` adalah logo SVG buatan proyek; komentar di `app.js` menyebut emotikon sebagai gambar vektor orisinal buatan proyek. Jadi keduanya bukan aset yang diekstrak dari APK. Jangan mengganti dengan aset tiruan atau menebak palet. Porting aset asli hanya dilakukan setelah resource APK dapat diekstrak, identitas resource diperiksa, dan kecocokan lisensi/hak penggunaan dipastikan.

## Temuan teknis yang perlu dibereskan

- Menu overflow kini memuat Tambah kontak, Pengaturan, dan Keluar. Panel Pengaturan hanya mencakup mode UI dan preferensi sesi; belum setara dengan halaman pengaturan APK asli.
- Grup memiliki alur buat/chat/tambah anggota pada source, tetapi fungsi pengelolaan dan pengalaman grup masih jauh dari BBM asli.
- Preferensi ingat sesi login dan pilihan mode adalah pengaturan yang benar-benar ada; pastikan keduanya bekerja pada reload dan logout.
- Badge pemilik perlu aktivasi database yang aman dan perlu tampil konsisten pada profil serta daftar kontak.
- Migrasi `0022_owner_auto_friendship.sql` disiapkan untuk membuat akun baru otomatis berteman dengan pemilik. Frontend kini mendengarkan perubahan tabel `friendships` lewat Supabase Realtime agar daftar kontak pemilik dan pengguna ikut diperbarui tanpa reload. Migrasi 0022 belum diterapkan pada Supabase aktif. Migrasi memakai satu-satunya profil `is_verified = true` sebagai pemilik, tanpa UUID di frontend.
- Migrasi Supabase jangan dijalankan ulang tanpa mencocokkan migration history database aktif.
- Security Advisor pernah melaporkan temuan yang perlu ditinjau, termasuk leaked-password protection nonaktif, optimasi RLS, fungsi SECURITY DEFINER, indeks foreign key, dan policy duplikat. Audit statis bukan bukti aman.

## Uji wajib sebelum disebut final

- [ ] Login, daftar, reset password, sesi tersimpan/tidak tersimpan.
- [ ] Dua akun: kontak, auto-friend pemilik, pesan dua arah, delivered/read, realtime, reconnect.
- [ ] Profil, PIN, avatar, status, badge pemilik.
- [ ] Grup: buat, tambah anggota, akses anggota, kirim pesan, keluar/kelola grup.
- [ ] Lampiran: izin pengirim/penerima dan penolakan akses pihak ketiga.
- [ ] Mode BBM Original dan BBM Original Android: semua layar dan komponen.
- [ ] Screenshot berdampingan dengan APK asli pada ukuran layar dan density yang sama.
- [ ] Aset gambar, font, emotikon, dan audio diperiksa dari resource APK.
- [ ] Uji browser Android, desktop, jaringan lambat, offline/online, dan aksesibilitas dasar.

## Kesimpulan

Source web sudah memiliki sebagian alur inti messenger dan dua mode presentasi, tetapi **belum terbukti sebagai port BBM original yang identik dan belum boleh disebut final/aman untuk publik**. Prioritas berikutnya adalah audit resource APK dan visual per layar, menyelesaikan pengaturan dan pengalaman grup, mengaktifkan auto-friendship/badge melalui migrasi yang benar, lalu uji end-to-end dan security review.
