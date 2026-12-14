# BBMate — Roadmap dan status proyek

Dokumen ini menjadi catatan utama progres agar pekerjaan, file SQL, dan langkah setup tidak diulang tanpa alasan.

## Posisi terakhir yang diketahui

- Frontend dan skema backend untuk migrasi **0001–0016** sudah ada di repository. Database aktif dilaporkan sudah menjalankan migrasi 0001–0016 berdasarkan konfirmasi pengguna pada 8 Desember 2026.
- Database Supabase dilaporkan sudah menjalankan **0001–0016** pada 8 Desember 2026. Ini berdasarkan hasil Success yang dikirim pengguna; belum diverifikasi langsung melalui riwayat migrasi Supabase.
- Migrasi **0009–0015 dilaporkan sukses**. Migrasi 0012 memulihkan kolom `group_members.role`; migrasi 0015 membatasi akses email profil.
- Kode sudah diperiksa secara statis, tetapi belum lulus uji runtime dengan dua akun sungguhan.
- Database aktif sudah dilaporkan sampai 0016. Jangan jalankan ulang migrasi mana pun atau file ALL_IN_ONE pada database ini.

## Fitur yang sudah tersedia di kode

| Fitur | Status kode | Catatan |
|---|---|---|
| Daftar akun dan login email/password | Ada | Belum diuji end-to-end |
| Profil, nama tampilan, status, PIN pribadi | Ada di kode | Pengguna melaporkan migrasi 0013 sukses; perlu uji tampilan PIN di aplikasi |
| Tambah kontak via email dan terima permintaan | Ada | Perlu uji dua akun |
| Chat pribadi realtime | Ada | Perlu uji realtime dua akun |
| Ping | Ada | Dikirim sebagai pesan khusus |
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
| 0016 | Akses lampiran penerima dibatasi ke file yang benar-benar terhubung ke pesan untuknya | Sudah diterapkan sebelum audit ini |\n| 0017 | Pencarian teman melalui email atau PIN | Tercatat di riwayat migrasi aktif |\n| 0018 | Avatar profil privat | Tercatat di riwayat migrasi aktif |\n| 0019 | Security hardening | Tidak tercatat di riwayat; efek hardening terlihat pada konfigurasi fungsi aktif. Jangan jalankan ulang. |\n| 0020 | Izin kolom status_text profil | Tercatat di riwayat migrasi aktif |\n| 0021 | Status delivered dan publikasi realtime | Tercatat di riwayat migrasi aktif |\n| 0022 | Foreign key chat grup | Tercatat di riwayat migrasi aktif |\n| 0023 | Akses storage gambar grup | Tercatat di riwayat migrasi aktif |

**Status database aktif:** riwayat migrasi aktif mencatat 0017, 0018, dan 0020–0023. Efek 0019 terlihat pada konfigurasi fungsi aktif, meski riwayat migrasi tidak mencatatnya. Jangan jalankan ulang migrasi apa pun atau `ALL_IN_ONE` pada database aktif.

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
- Migrasi aktif telah diaudit sampai 0023 (dengan catatan khusus 0019 di atas). Jangan jalankan ulang migrasi lama. Lanjutkan pengujian RLS dan akses dari dua akun.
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


## UI porting roadmap — APK asli 1.0.0.72 (source of truth)

**Aturan status:** checkbox hanya boleh menjadi `[x]` setelah bukti asset/source dan uji browser dicatat. Klaim dokumentasi lama tidak otomatis dianggap lulus. `[~]` = sebagian; `[ ]` = belum; `[!]` = mismatch/placeholder terdeteksi. Setiap tahap yang disetujui dikunci pada commit SHA; jangan mengubah file tahap lulus kecuali ada bug/regresi terkonfirmasi atau permintaan pemilik. Perubahan tahap berikutnya wajib terisolasi dan tidak melakukan refactor massal.

### Tahapan dan gerbang kelulusan
- [x] **G0 — Referensi sumber:** APK user diidentifikasi sebagai baseline yang disebut dokumentasi repo, BBM Android 1.0.0.72; APK adalah rujukan utama, bukan desain ulang.
- [~] **G1 — Inventaris & provenance aset:** emoticon dan login telah diverifikasi langsung oleh pemilik proyek (lihat log verifikasi). Inventaris aset lainnya (APK path → repo path → hash/dimensi → penggunaan runtime) masih perlu disusun; G1 belum menyeluruh.
- [x] **G2 — Login page:** LULUS verifikasi visual/fungsi oleh pemilik proyek. Dikunci (freeze); jangan audit ulang atau ubah tanpa bug nyata/regresi atau instruksi pemilik. Email/password sebagai adaptasi auth web diterima untuk proyek.
- [~] **G3 — Shell/navigasi utama:** ikon tab original tersedia; struktur, urutan, overflow, ukuran, state aktif, dan layout harus dicocokkan serta diuji.
- [~] **G4 — Kontak & undangan:** aset/search/list ada; avatar placeholder, state/actions, serta semua ikon dan layout perlu verifikasi terhadap APK.
- [~] **G5 — Chat & composer:** bubble asli tersedia; composer saat ini memiliki attachment emoji, tombol PING dan tombol kirim eksplisit. Bandingkan satu per satu dengan APK; adaptasi web boleh, tetapi jangan mengklaim pixel/behavior original jika berbeda.
- [~] **G6 — Emoticon:** verifikasi seluruh daftar APK (jumlah, kode, nama/shortcut, gambar, mapping, tampilan dan insert) terhadap aset repo dan runtime; jangan hanya cek jumlah file.
- [~] **G7 — Profil/PIN/status:** cek avatar/default, status presence, PIN, tombol dan layout; hilangkan placeholder jika aset original tersedia.
- [~] **G8 — Grup & feed:** verifikasi fitur inti yang disepakati dan aset/layout yang dipakai; fitur non-inti boleh dicatat sebagai deferred, bukan dianggap selesai.
- [ ] **G9 — Integrasi/runtime regression:** smoke test browser mobile, auth backend, kontak/chat/realtime, ping, emoticon, refresh/reconnect, serta console/network error.
- [ ] **G10 — Final release gate:** semua MUST-HAVE ditandai [x], tidak ada placeholder aset original yang belum dijelaskan, audit visual dan runtime lulus, README/asset manifest/known limitations sinkron, ZIP/deploy final baru dibuat.

### Baseline audit saat roadmap dibuat
- Branch yang diaudit: `preview/bbm-original-ui-fixes` (jangan mengubah `main`).
- Login page: pemilik telah memverifikasi tampilan/fungsi dan menyatakan sesuai. Status lulus; catatan placeholder/logo approximation lama di kode/dokumentasi tidak boleh dipakai untuk membuka ulang tahap ini tanpa bukti bug atau arahan pemilik.
- Avatar: CSS/JS menyediakan fallback inisial/warna; perlu audit apakah aset default BBM yang cocok tersedia dan harus digunakan sesuai sumber.
- Composer: implementasi memiliki attachment button berbasis karakter 📎 serta tombol PING/send; dibandingkan dengan XML APK sebelum final.
- Emoticon: daftar alias di `bbm.js` dan PNG repo belum dibuktikan satu-ke-satu terhadap inventaris APK. **Belum lulus.**
- Aset attachment original ada di repo; keberadaan file belum membuktikan seluruh screen/flow menggunakan aset tersebut.

### Change-freeze / anti-regresi
1. Setelah tahap lolos, catat commit SHA, file yang disetujui, bukti (APK resource, hash/screenshot/test), lalu tandai [x].
2. Pekerjaan berikutnya hanya menyentuh file/komponen tahap berjalan. Jangan format ulang/refactor file tahap lain.
3. Jika kebutuhan lintas tahap tak terhindarkan, tulis alasan dan dampak, minta persetujuan, lalu regression-test tahap terkait sebelum mengubah status.
4. Jangan mengganti aset original dengan SVG/emoji/gradient/initials buatan bila asset original ditemukan. Jika tidak ada aset, dokumentasikan keputusan web-adaptation dan jangan menyebutnya original.
5. Status [x] berarti evidence-backed dan tested; bukan sekadar file sudah ditulis, CI statis hijau, atau preview terlihat.


### Log verifikasi pemilik — 14 Desember 2026
- [x] Login page — pemilik menyatakan sudah sesuai; freeze.
- [x] Emoticon — pemilik menyatakan aset original dan fitur sudah sesuai; freeze.
- Kedua item ini tidak masuk lingkup audit ulang/pekerjaan berikutnya. Hanya dibuka kembali bila ada bug/regresi terkonfirmasi atau permintaan pemilik.


## Audit navigasi APK asli — 14 Desember 2026

- APK BBM Android 2013 yang diunggah pengguna diperiksa langsung. `res/layout/view_main_tab_bar.xml` adalah Binary XML; struktur memuat lima area tab utama beserta dua area overflow di sisi bar. Resource APK juga memuat ikon asli `ic_tab_taboverflow`, `ic_tab_actionoverflow_centered`, dan lima ikon tab utama.
- Web saat ini baru menampilkan lima tab fungsional (Obrolan, Kontak, Grup, Pembaruan, Undangan). Dua area overflow belum dipasang karena perilaku/aksi aslinya belum dibuktikan; tidak akan diberi fungsi rekaan.
- Penyesuaian CSS pada commit `db1e8c16418c0b1460001f622765f639ac73a8ec`: ukuran ikon tab menjadi 28,5 CSS px, sesuai aset PNG 57×57 pada density xhdpi (28,5 dp); jarak ikon-label dihapus. Latar hitam dan tinggi bar 31 px dipertahankan.
- Status: penyesuaian ukuran visual selesai; navigasi belum dinyatakan identik 100% karena selector latar aktif, dimensi detail, serta perilaku dua overflow belum seluruhnya dipetakan dari resource APK.


## Koreksi navigasi berbasis pembacaan Binary XML — 14 Desember 2026

- `view_main_tab_bar.xml` berhasil dibaca sampai atribut tiap child view. Urutan layout: `tab_leftmenu`, `tab_invites`, `tab_updates`, `tab_chats`, `tab_contacts`, `tab_groups`, `tab_overflow`.
- `tab_invites` dan `tab_updates` memiliki `visibility=GONE` pada layout awal. Lima slot yang terlihat: menu kiri, Chats, Contacts, Groups, menu aksi kanan. `main_tab_bar_view_tab_count=5` juga terkonfirmasi di `resources.arsc`.
- Ukuran sumber terverifikasi: bar 62.5dp; ikon Chats 28.5×28.5dp; Contacts 28.5×28.5dp; Groups 31.5×26dp; menu kiri 40.5×40.5dp; ikon menu kanan 4×17dp. Jarak ikon atas 12dp; margin label bawah 8dp; label 10sp, putih, shadow hitam dengan dy=1 dan radius=1.
- Warna selector tab terverifikasi: tidak aktif top `#313131` ke bottom `#252525`; aktif top `#3D3D3D` ke bottom `#323232`. Garis pemisah tidak aktif `#484848`; garis aktif `#00A8DF`. Root bar hitam `#000000`.
- Commit ini mengganti lima tab web yang sebelumnya tampil serentak menjadi lima slot visual awal sesuai APK. Tombol overflow kiri/kanan ditampilkan memakai PNG asli dan sengaja dinonaktifkan sementara; tidak ada perilaku rekaan. Fitur Updates/Invites tetap ada di kode, tetapi belum ditautkan ke menu overflow.
- CSS memakai ikon asli yang sudah ada dan aset pendukung yang baru ditambahkan byte-for-byte. Label Indonesia dipertahankan sebagai lokalisasi; struktur dan ukuran mengikuti layout APK.
- **Batas verifikasi:** pemetaan layout/resource sudah evidence-backed, tetapi kesamaan piksel akhir belum boleh diklaim 100% sampai screenshot browser pada ukuran layar target dibandingkan berdampingan dengan screenshot/emulator APK yang sama. Status G3 tetap [~] sampai uji visual itu lulus.


### Integrity verification continuation — 15 December 2026

- Rechecked the original APK ZIP bytes against the Git blob hashes of all tab-bar assets currently kept in the preview branch. The existing left overflow icon, centered right overflow icon, dark left overflow variant, both top-line nine-patches, overflow shadow, and pressed-state nine-patch match byte-for-byte.
- Two attempted binary uploads failed hash verification and were deleted; they are not counted as present. The left overflow image path in the app markup was corrected to the existing verified original file under `assets/tabicons/`.
- The APK layout's default visible children are the left menu slot, Chats, Contacts, Groups, and right action overflow. Invites and Updates are marked GONE in the APK layout's initial state. The five-slot web markup now follows this default arrangement; overflow controls remain disabled until their Android behavior is ported.
- Pixel-identical status is **not yet proven**. The CSS is a web approximation of Android drawable/nine-patch selectors. A same-device, same-density screenshot comparison against the original APK is still mandatory before this navigation section can be marked complete.


## Catatan lanjutan — 15 Desember 2026

- Tombol overflow kiri dan kanan yang sebelumnya nonaktif kini memiliki perilaku web: overflow kiri membuka tab Undangan/Pembaruan; overflow kanan menyediakan Tambah kontak/grup, Profil, dan Keluar.
- Menu mendukung penutupan dengan klik di luar dan tombol Escape, serta atribut aksesibilitas `aria-expanded`/`aria-controls`.
- Ini adalah adaptasi interaksi web untuk fitur yang sudah tersedia di aplikasi; susunan item menu belum disahkan sebagai salinan perilaku menu Android asli. Tidak boleh dicentang sebagai porting 1:1 sebelum isi menu dan screenshot aplikasi asli dibandingkan.
- Aset ikon tetap memakai file APK yang sudah diverifikasi hash sebelumnya. Tidak ada aset baru yang dibuat.
- **Biaya:** tidak ditambahkan layanan berbayar, domain berbayar, atau proses build berbayar. Deploy yang direncanakan memakai Cloudflare Pages free tier dan Supabase free tier yang sudah dikonfigurasi. Batas gratis dapat berubah/terlampaui; pastikan kedua akun tetap pada paket Free dan jangan aktifkan billing/upgrade. Jika kuota habis, fitur dapat berhenti/terbatas—jangan otomatis beralih ke layanan berbayar.
- Belum ada uji runtime menu pada browser ponsel atau verifikasi screenshot terhadap BBM Android asli. Status rilis tetap belum final.


## Audit kode aktif — 15 Desember 2026

- Daftar Grup sudah memiliki empty state ketika tidak ada grup. Tab Pembaruan juga sudah memiliki empty state ketika tidak ada status aktif. Temuan lama bahwa keduanya tidak muncul tidak berlaku pada kode aktif yang diperiksa.
- Pagination chat pribadi dan grup sudah memuat 50 pesan terbaru, lalu menyediakan tombol untuk memuat riwayat sebelumnya. Belum diuji terhadap dataset besar di runtime.
- Ping pribadi sudah dirender sebagai system notice merah. Masalah yang benar-benar ditemukan: membuka ulang chat dapat memutar ulang suara Ping lama karena renderer yang sama dipakai untuk riwayat dan realtime. Perbaikan: notifikasi suara hanya dipicu dari event realtime baru; render riwayat dan pesan buatan sendiri tidak memicu notifikasi masuk.
- Service worker sebelumnya menunjuk file lama yang tidak ada (`app.js`, `style.css`, `ui-modes.css`, `icons/bbmate.svg`) dan tidak didaftarkan oleh frontend. Akibatnya instalasi cache dapat gagal dan worker tidak berjalan. Sudah diperbaiki: shell cache kini mengikuti file aktual dari `index.html`, versi cache menjadi `bbmate-v17`, dan frontend mendaftarkan `sw.js` pada origin secure.
- Manifest aktif sudah memakai theme color biru `#087fae`; temuan lama bahwa warnanya hijau tidak berlaku pada file aktif.
- Pemeriksaan statis belum membuktikan perilaku service worker atau notifikasi pada browser Android. Perlu uji browser nyata.


## Audit backend live — 15 Desember 2026

- Pemeriksaan read-only melalui koneksi Supabase mengonfirmasi organisasi berada pada paket **Free** dan proyek database berstatus **ACTIVE_HEALTHY**. Tidak ada paket, branch database, add-on, atau layanan berbayar yang dibuat.
- Riwayat migrasi database aktif mencatat: 0017 friend lookup, 0018 profile avatars, 0020 profile status text permissions, 0021 delivered/realtime, 0022 group chat foreign keys, dan 0023 group picture storage access.
- **0019 tidak tercatat pada tabel riwayat migrasi**, tetapi kondisi fungsi aktif menunjukkan efek hardening-nya sudah ada: helper trigger tidak dapat dieksekusi oleh anon/authenticated dan fungsi terkait memakai search_path kosong. Jangan jalankan ulang 0019 hanya untuk mengisi riwayat.
- File SQL 0021–0023 sebelumnya hilang dari repository. Isi persisnya berhasil dipulihkan dari tabel `supabase_migrations.schema_migrations` pada database aktif, lalu ditambahkan kembali ke folder migrasi, bersama skrip NEXT 0019–0023. Paket `BBMate_ALL_IN_ONE.sql` kini diselaraskan untuk instalasi baru sampai 0023.
- **Tidak ada migrasi yang dijalankan oleh audit ini.** Semua query database yang dilakukan hanya SELECT/read-only.
- Supabase Security Advisor masih memberi peringatan: leaked-password protection nonaktif; beberapa SECURITY DEFINER RPC dapat dipanggil authenticated; ada 33 peringatan optimasi RLS init-plan dan 4 kelompok multiple-permissive-policy. Jangan mencabut EXECUTE RPC secara membabi buta karena frontend memakai beberapa di antaranya.
- Leaked-password protection membutuhkan paket Supabase Pro atau lebih tinggi menurut dokumentasi resmi. Karena proyek wajib Rp0 dan organisasi saat ini Free, fitur ini tidak diaktifkan. Catat sebagai batas keamanan paket gratis, bukan alasan untuk upgrade.
- Fungsi `mark_message_delivered(uuid[])` masih memakai `search_path=public`; fungsi membatasi update pada pesan yang penerimanya sama dengan `auth.uid()`, tetapi search_path perlu dipersempit pada migrasi keamanan berikutnya. Belum ada perubahan database.
- Status runtime: struktur dan metadata backend diperiksa, tetapi alur dua akun, realtime di perangkat, upload, dan seluruh RLS negatif masih harus diuji dari browser nyata.

## Aturan biaya yang telah dicek

- Supabase organisasi: Free (terverifikasi melalui pengaturan akun).
- Cloudflare Pages: deployment statis tanpa build command; tidak ada Worker berbayar atau add-on yang dibuat dalam pekerjaan ini.
- Jangan membuat Supabase branch/project baru karena dapat menambah biaya. Jangan mengaktifkan billing atau upgrade. Jika kuota Free habis, batasi/pause pemakaian; jangan beralih otomatis ke layanan berbayar.
