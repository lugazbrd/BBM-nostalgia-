# BBMate — Roadmap dan status proyek

Dokumen ini menjadi catatan utama progres agar pekerjaan, file SQL, dan langkah setup tidak diulang tanpa alasan.

## Posisi terakhir yang diketahui — diperbarui 10 Desember 2026

- Repository aktif: branch `feat/fase5-assets`, PR #10 masih terbuka. Jangan menganggap perubahan branch ini sudah masuk ke branch produksi.
- Pemeriksaan GitHub Actions untuk kode aplikasi pada commit `4bffe3a` lulus. Setelah itu ada perubahan dokumentasi dan koreksi komentar SQL bundle; CI untuk commit dokumentasi terbaru masih harus dikonfirmasi.
- Database live diperiksa langsung: RLS aktif pada tabel publik yang diaudit; kolom `profiles.avatar_url`, `profiles.status_text`, dan `messages.delivered_at` tersedia; RPC `mark_message_delivered`, `mark_message_read`, `get_my_bbm_pin`, `find_profile_by_email`, dan `find_profile_by_pin` tersedia.
- Migrasi 0021 (delivery receipt/realtime) dan 0022 (foreign key grup) telah diterapkan. Foreign key `group_members.group_id` dan `group_messages.group_id` telah diverifikasi mengarah ke `chat_groups(id)`. Jangan jalankan ulang migrasi ini atau bundle All-in-One pada database aktif.
- Audit izin fungsi menemukan fungsi SECURITY DEFINER di schema public tidak dapat dieksekusi oleh role `anon`; fungsi yang memang dipakai aplikasi dapat dieksekusi oleh `authenticated`.
- `supabase/BBMate_ALL_IN_ONE.sql` berisi migrasi 0001–0022 untuk database baru. Komentar rentang migrasinya sudah diperbaiki agar tidak lagi menyebut 0001–0011.
- Hosting live adalah Cloudflare Worker `bbmate` dengan Workers Static Assets, bukan Pages. Versi Worker 218 terakhir terlihat aktif pada 100% traffic (10 Desember 2026, 16:41 UTC). Versi ini terbit setelah perubahan shortcut profil di header chat; hubungan persis antara versi Worker dan commit GitHub belum diverifikasi.
- Audit ulang pohon APK menemukan 4.563 file resource (11.175.543 byte). Tidak ditemukan paket 230 PNG bendera negara, 14 JPG avatar tambahan, atau halaman bantuan HTML seperti yang tertulis pada inventaris lama; tersedia `flags.json`, variasi density `default_avatar.png`, ikon bantuan, dan `help.xml`.
- Uji dua akun pada HP fisik, audio pada browser Android, realtime, storage, dan tampilan visual masih harus dilakukan. Pemeriksaan CI/static bukan pengganti uji runtime.

## Fitur yang sudah tersedia di kode

| Fitur | Status kode | Catatan |
|---|---|---|
| Daftar akun dan login email/password | Ada | Belum diuji end-to-end |
| Profil, nama tampilan, status, PIN pribadi | Ada di kode | Pengguna melaporkan migrasi 0013 sukses; perlu uji tampilan PIN di aplikasi |
| Tambah kontak via email dan terima permintaan | Ada | Perlu uji dua akun |
| Chat pribadi realtime | Ada | Perlu uji realtime dua akun |
| Ping | Ada | Dikirim sebagai pesan khusus |
| Typing indicator | Ada di kode | Realtime Broadcast sementara; tidak disimpan ke database |
| Voice note pribadi | Ada di kode | Rekam via MediaRecorder dan kirim sebagai audio/webm atau audio/ogg melalui bucket lampiran privat |
| Broadcast pesan | Ada di kode | Mengirim satu pesan privat terpisah ke kontak accepted yang dipilih |
| PIN QR / barcode | Ada di kode | Membuat QR PIN; scan kamera memakai BarcodeDetector bila browser mendukung |
| Daftar anggota grup | Ada di kode | Membaca group_members dan menampilkan profil/role; tidak mengubah skema |
| Chat multi-orang | Ada di kode | Setup grup dapat menambahkan beberapa email melalui RPC add_group_member yang sudah ada |
| Berbagi lokasi | Ada di kode | Browser geolocation, dikirim sebagai pesan pribadi atau pesan grup biasa; tidak membuat tabel baru |
| Acara grup | Ada di kode | Kartu acara dan RSVP disimpan sebagai pesan grup bertipe khusus di group_messages |
| Daftar bersama grup | Ada di kode | Checklist bersama dengan update state melalui pesan grup; tanpa tabel baru |
| Tanda pesan dibaca | Ada | Membutuhkan migrasi 0006 |
| Update/status 24 jam | Ada | Migrasi 0014 membatasi visibilitas ke pemilik dan kontak accepted; perlu uji RLS |
| Buat grup dan chat grup | Ada | Migrasi 0010 dan kompatibilitas role 0012 dilaporkan sukses; perlu uji dua akun |
| Undang anggota grup via email | Ada | Membutuhkan migrasi 0007 |
| Lampiran privat maksimal 10 MB | Ada | Membutuhkan migrasi 0005; perlu uji akses storage |
| Edit pesan sendiri (15 menit) dan tarik pesan | Ada | Membutuhkan migrasi 0008 |
| Emoticon gambar orisinal dan Ping | Ada | Tidak membutuhkan migrasi tambahan |
| Cari, salin, balas, teruskan pesan | Ada | Pencarian hanya pada pesan yang sudah dimuat |
| Reaksi pesan | Ada | Migrasi 0009 dilaporkan sukses; perlu uji dua akun |
| Tampilan responsif dan PWA | Ada | Belum diuji lintas perangkat/browser |

## Migrasi database — jangan mengulang

| Migrasi | Fungsi | Status terakhir |
|---|---|---|
| 0001 | Skema akun, kontak, pesan | Sudah dijalankan |
| 0002 | Badge pemilik | Sudah dijalankan |
| 0003 | RLS dasar dan pencarian kontak | Sudah dijalankan |
| 0004 | Grup dan status | Sudah dijalankan |
| 0005 | Lampiran privat | Sudah dijalankan |
| 0006 | Read receipt | Sudah dijalankan |
| 0007 | Undangan anggota grup | Sudah dijalankan |
| 0008 | Edit dan tarik pesan | Sudah dijalankan |
| 0009 | Reaksi pesan | Sukses menurut laporan pengguna |
| 0010 | Perbaikan validasi anggota saat mengirim pesan grup | Sukses menurut laporan pengguna |
| 0011 | Pembatasan kolom profil/pesan dan perbaikan privasi | Sukses menurut laporan pengguna |
| 0012 | Kompatibilitas kolom role anggota grup | Sukses menurut laporan pengguna |
| 0013 | RPC untuk mengambil PIN milik akun sendiri saja | Sukses menurut laporan pengguna |
| 0014 | Privasi status: hanya akun sendiri dan kontak accepted | Sukses menurut laporan pengguna |
| 0015 | Privasi email profil: email tidak lagi terbaca lewat query profil biasa | Sukses menurut laporan pengguna (8 Desember 2026) |
| 0016 | Akses lampiran penerima dibatasi ke file yang benar-benar terhubung ke pesan untuknya | Sukses menurut laporan pengguna (8 Desember 2026) |

**Status database aktif:** migrasi 0001–0016 dilaporkan sudah sukses oleh pengguna pada 8 Desember 2026. Jangan jalankan ulang `NEXT_0016.sql`, migrasi 0001–0016, atau `ALL_IN_ONE` pada database aktif.

**Catatan keamanan:** migrasi 0011 sudah menghapus PIN dari hasil `find_profile_by_email` dan membatasi kolom profil yang dapat dibaca. Migrasi 0013 menyediakan RPC self-only untuk menampilkan PIN milik akun aktif. Tetap lakukan uji dua akun untuk memastikan pembatasan ini bekerja pada runtime.

Kebijakan kirim pesan grup pada 0004 juga memiliki referensi kolom yang ambigu. Migrasi 0010 memperjelas bahwa pengirim harus menjadi anggota grup tujuan yang tepat. Sampai perbaikan itu terpasang dan dites, jangan membuka penggunaan grup untuk publik.

## Pekerjaan yang masih harus diselesaikan

### Tahap 1 — Audit dan rapikan kode
- Audit statis alur grup, undangan anggota, dan reaksi telah dilanjutkan setelah migrasi 0012. Pembuatan grup menambahkan pemilik ke `group_members` tanpa mengirim kolom `role`; nilai default `member` dipakai, sementara hak pemilik tetap diverifikasi melalui `chat_groups.owner_id` pada fungsi undangan.
- Selesaikan pemeriksaan alur login, kontak, pesan, grup, status, lampiran, dan logout.
- Tambahkan penanganan error dan loading yang konsisten agar kegagalan tidak terlihat seperti pesan berhasil.
- Implementasi RPC `get_my_bbm_pin()` selesai: hanya mengembalikan PIN akun yang sedang login; frontend menampilkan PIN pribadi setelah migrasi 0013 dijalankan. Jangan membuka PIN pengguna lain.
- Reaksi aktif setelah pengguna melaporkan migrasi 0009 sukses.
- Pastikan tampilan ponsel, keyboard, tombol kembali, dan perpindahan tab tidak saling merusak state.

### Tahap 2 — Database dan keamanan
- Migrasi 0001–0016 dilaporkan sukses. Jangan jalankan ulang migrasi lama. Lanjutkan pengujian RLS dan akses dari dua akun.
- Uji RLS untuk profil, permintaan kontak, pesan pribadi, grup, status (termasuk privasi kontak di 0014), dan storage.
- Pastikan pengguna tidak dapat membaca atau mengubah data milik pengguna lain.
- Uji upload, unduh, dan penghapusan lampiran privat.

### Tahap 3 — Uji fungsi nyata
Uji menggunakan dua akun berbeda:
1. Daftar, login, logout, dan login kembali.
2. Cari kontak, kirim permintaan, terima permintaan.
3. Kirim pesan dua arah, Ping, read receipt, edit, dan tarik pesan.
4. Upload dan buka lampiran dari kedua akun; pastikan orang luar tidak bisa membukanya.
5. Buat grup, undang anggota, kirim pesan, dan cek akses anggota.
6. Buat status dan cek masa aktif 24 jam.
7. Uji koneksi putus, refresh halaman, dan buka ulang dari ponsel.

### Tahap 4 — Siap rilis
- Review keamanan final dan aturan Supabase Auth.
- Atur URL redirect, domain HTTPS, backup, serta batas penggunaan/anti-spam.
- Uji deploy pada hosting statis.
- Siapkan ZIP final yang berisi file siap upload dan panduan setup yang sesuai kondisi database; bukan ZIP setengah jadi.

## Fitur setelah versi inti stabil

Voice note, berbagi lokasi, sticker pack, moderasi lanjutan, badge donatur otomatis, dan fitur sosial tambahan. Tidak dikerjakan sebelum fitur inti dan keamanan lulus uji.

## Catatan pekerjaan terbaru — 8 Desember 2026

- Memperbaiki race condition saat berpindah kontak: hasil pemuatan riwayat chat lama tidak lagi boleh masuk ke percakapan yang baru dibuka.
- Service worker dinaikkan ke cache **bbmate-v5**. File aplikasi utama kini memakai strategi network-first dengan cache fallback agar pembaruan app.js/style.css/config.js tidak tertahan oleh cache lama.
- GitHub Actions berhasil pada commit `f6f31c1878e0bf0bdab38572a419e9ee6f9cfb06`: pemeriksaan sintaks JavaScript, aset, dan envelope SQL lulus.
- Ini tetap pemeriksaan statis. Belum ada klaim bahwa Supabase, realtime, storage, atau alur dua akun sudah dites langsung.

## Catatan audit lanjutan

- Audit privasi menemukan email profil dapat dibaca akun yang terhubung. Migrasi 0015 mencabut SELECT kolom `profiles.email` dari authenticated, mempersempit hasil RPC pencarian email menjadi ID akun saja, serta frontend tidak lagi meminta email profil. Pengguna melaporkan migrasi 0015 sukses dijalankan.

- Perapian lanjutan frontend: hasil pemuatan feed/grup tidak lagi menimpa tab yang sudah ditinggalkan; error pemuatan profil kontak/status ditampilkan; tombol undang anggota grup hanya muncul untuk pemilik/admin (otorisasi server tetap ditegakkan RPC). Refresh daftar kontak juga tidak lagi menimpa tampilan tab update/grup saat prosesnya selesai terlambat. Syntax check dan static checks lulus pada commit `f1bde0f3ccf11c9e7770314ca04262fe3581ba26` (run `48000033203`).

- GitHub Actions berhasil pada commit `b8b7241bb61a18e5c663579c4b9292a0950557df` (run `48000711442`): JavaScript, aset, migrasi 0001–0015, paket All-in-One, dan sinkronisasi `NEXT_0015.sql` lulus pemeriksaan statis.

## Perbaikan anti-pengulangan yang sudah ditambahkan

- CI memeriksa bahwa SQL bundle benar-benar memuat isi migrasi 0001–0015.
- CI memeriksa satu pasangan BEGIN/COMMIT pada SQL bundle, skrip upgrade 0009–0011, serta NEXT_0012, NEXT_0013, NEXT_0014, dan NEXT_0015; isi migrasi 0012–0015 dibandingkan dengan skrip upgrade masing-masing.
- CI memeriksa urutan pemuatan Supabase SDK → config.js → app.js dan keberadaan aset utama.
- Menu reaksi diaktifkan setelah pengguna melaporkan migrasi 0009 sukses.
- Pengguna melaporkan migrasi 0012 sukses; kolom `group_members.role` kini diasumsikan tersedia pada database aktif.
- Workflow GitHub static checks sukses pada commit `6faf6a713b67378c55125bdd13502009a15fb31a`.
- Error SQL 0011 sempat menunjukkan `group_members.role` tidak tersedia; migrasi 0012 kemudian dilaporkan sukses dan memulihkan kolom tersebut.
- Skrip `NEXT_0009_TO_0011.sql` disiapkan khusus untuk database yang sudah sampai 0008; tidak menyentuh migrasi 0001–0008.
- Label identitas kini menampilkan PIN asli melalui RPC `get_my_bbm_pin()` yang hanya mengembalikan PIN akun aktif; PIN tidak dibaca dari potongan UUID.

- GitHub Actions berhasil pada commit `f00904442295490a6ef91196e5a086a629f9ca04` setelah pembaruan status migrasi 0012.
- GitHub Actions berhasil pada commit `b117127f5aecb7f49c24d1cd920f2eae4448876c` (run `47997657246`): pemeriksaan sintaks, aset, dan sinkronisasi migrasi 0012 lulus.
- Migrasi 0013 dan tampilan PIN pribadi ditambahkan. GitHub Actions berhasil pada commit `41c2258ff580aa1afc0809273dc3099f6ebf38d7` (run `47998130724`); pengguna kemudian melaporkan migrasi 0013 sukses dijalankan.
- Audit status menemukan bahwa feed sebelumnya bisa dibaca semua akun login. Migrasi 0014 membatasi status hanya untuk pemilik dan kontak dengan hubungan `accepted`. Pengguna melaporkan migrasi 0014 sukses dijalankan.

- GitHub Actions berhasil setelah migrasi 0014 dicatat pada commit `b2db80cafe95f2ed5ea242d73072030e38d4f2b6` (run `47999203598`): pemeriksaan statis dan sinkronisasi paket SQL lulus.


## Audit pra-deploy — 8 Desember 2026

- Repository tetap **private**. Konfigurasi deployment disiapkan untuk Cloudflare Pages: tanpa build command, output directory root, dan tanpa mengubah visibility repository.
- Ditambahkan `_headers` untuk Content Security Policy dan header keamanan browser. Pemeriksaan proyek/CI kini memastikan file dan header penting tersebut tersedia.
- Panduan `DEPLOY.md` diperbarui dengan langkah Cloudflare Pages serta pengaturan Supabase Auth URL. `README.md` diselaraskan dengan alur tersebut.
- Pemeriksaan source-level mencocokkan tabel dan RPC yang dipanggil frontend dengan skema/migrasi yang tersedia. Review SQL juga memeriksa pembatasan kolom profil, pesan, status, grup, dan storage.
- GitHub Actions pada commit deployment terakhir lulus pemeriksaan statis. Ini **belum** membuktikan runtime Supabase, realtime, upload privat, atau perilaku dua akun.
- **Status: belum dinyatakan siap rilis publik.** Masih perlu deploy beta ke HTTPS, uji alur nyata dengan dua akun, dan cek ulang aturan Auth/RLS/storage dari browser.


## Audit lanjutan — 8 Desember 2026

- Audit akses storage menemukan bahwa aturan lama berbasis folder belum memastikan file yang dibaca penerima benar-benar terhubung ke pesan yang dikirim kepadanya.
- Ditambahkan migration 0016 untuk mewajibkan kecocokan `attachment_path`, pengirim, dan penerima pada baris pesan sebelum penerima dapat membaca file. Akses pemilik file tetap tersedia.
- Database aktif dilaporkan sudah menjalankan migration 0016 berdasarkan konfirmasi pengguna pada 8 Desember 2026. Jangan jalankan ulang migration 0016, migration sebelumnya, atau bundle All-in-One.
- Pengguna mengonfirmasi migration 0016 sukses dijalankan. Langkah berikutnya adalah tes upload, buka file oleh pengirim dan penerima, serta pastikan akun lain tidak bisa membaca file tersebut.


## Catatan audit terbaru — 9 Desember 2026

- Ditemukan izin kolom `profiles.status_text` belum diberikan, padahal frontend memakainya pada pemuatan profil/kontak dan penyimpanan profil. Kondisi ini dapat menggagalkan pemuatan daftar kontak serta penyimpanan perubahan profil (termasuk foto). Migrasi **0020_profile_status_text_permissions.sql** sudah diterapkan pada database aktif dan dicatat di branch pengembangan. Izin hanya diberikan untuk kolom `status_text`; kebijakan RLS profil tetap berlaku.
- Bucket `profile-avatars` terverifikasi privat, batas 3 MB, dengan format JPEG/PNG/WebP/GIF. Kebijakan storage untuk pemilik dan kontak terhubung sudah ada di database aktif.
- Audit fungsi menemukan delapan RPC `SECURITY DEFINER` yang memang dipakai frontend dan tetap memerlukan audit otorisasi per fungsi. Pemeriksaan body menunjukkan pemeriksaan identitas/pemilik pada fungsi edit/tarik pesan, penerima pada read receipt, dan anggota grup pada fungsi akses grup. Lookup PIN masih perlu ditinjau dari sisi pembatasan percobaan.
- Supabase Security Advisor saat ini masih memperingatkan delapan RPC `SECURITY DEFINER` yang dapat dipanggil role authenticated dan fitur perlindungan kata sandi bocor yang belum aktif. Jangan mencabut akses RPC aplikasi secara membabi buta karena akan mematikan fitur.
- Ini audit kode/database dan perbaikan backend; belum merupakan uji end-to-end dua akun dan belum berarti frontend branch sudah terpasang di situs produksi.


## Catatan pekerjaan — dua generasi UI BBM (9 Desember 2026)

- Riset membedakan BBM Original pada perangkat BlackBerry OS dari BBM Android lintas platform generasi awal (2013). BBM 10 / Hub tidak dijadikan pilihan ketiga agar lingkup tetap fokus.
- Ditambahkan pilihan **BBM Original** dan **BBM Android** pada halaman masuk, serta tombol ganti tampilan setelah login.
- Kedua mode memakai satu Supabase Auth session, satu PIN, tabel pesan/kontak/grup yang sama, dan channel Realtime yang sama. Preferensi tampilan disimpan lokal terpisah dari kredensial/login.
- Skin Original memakai nuansa handheld BlackBerry klasik; skin Android mempertahankan antarmuka biru BBMate yang sudah ada sebagai basis BBM Android awal.
- Tidak ada migrasi database dan tidak ada perubahan pada kebijakan RLS.
- Status verifikasi: perubahan kode sudah ditulis ke branch pengembangan. Tetap perlu pemeriksaan sintaks/CI dan uji dua akun nyata untuk memastikan pesan lintas mode, pergantian mode saat chat aktif, serta tampilan ponsel. Belum di-merge dan belum di-deploy ke produksi.


## Fase pelaksanaan (status saat ini)

- **Fase 3 — Keamanan: BELUM SELESAI.** Audit/hardening berjalan; masih ada temuan SECURITY DEFINER dan leaked-password protection yang sebelumnya dilaporkan belum aktif. RLS, Auth, CAPTCHA, SMTP, serta uji tiga akun wajib dituntaskan dan diverifikasi.
- **Fase 4 — UI + aset: DALAM PENGERJAAN.** Skin BBM Original/Android, aset utama APK, emotikon, audio, typing indicator, voice note privat, dan broadcast sudah masuk ke branch pengembangan. Uji runtime dua akun dan penyelesaian fitur parity lainnya masih berjalan.
- **Fase 5 — Penggantian aset dan rilis publik: BELUM DIMULAI / BLOCKED.** Ganti atau hapus aset tanpa izin, simpan bukti izin di `docs/permission/`, jalankan pemeriksaan publik, dan selesaikan checklist DEPLOY.md sebelum membuka akses publik.


## Catatan parity BBM 2.13.1.14 — 10 Desember 2026

- APK referensi `BBM 2.13.1.14(cara.my.id).zip.apk` dan paket aset Fase 4 ditemukan di Library, diekstrak, dan arsip lulus `testzip()`.
- Referensi memuat 5.149 entri APK, 201 file emotikon, resource UI, dan audio asli. Paket aset aktif berisi 213 aset UI/fitur yang dipetakan; ribuan resource native/iklan/SDK yang tidak dipakai web disimpan sebagai arsip cadangan, bukan disalin membabi buta ke deployment.
- Frontend ditambah typing indicator Realtime Broadcast, voice note privat (MediaRecorder + bucket chat-attachments yang sudah menerima audio/webm dan audio/ogg), dan broadcast ke kontak terpilih melalui tabel messages yang sudah ada.
- Tidak ada SQL, migration, RLS, Auth, security setting, atau perubahan konfigurasi Supabase pada pekerjaan ini.
- GitHub Actions static checks lulus pada commit `7b733c2a6779bca4d6ac168a77e59b42253c1a7e`. Ini bukan bukti runtime voice note dua akun; izin mikrofon dan pengiriman/pemutaran harus dites di perangkat HTTPS.
