# Roadmap BBM Nostalgia

Status dan aturan proyek yang mengikat berada di [PROJECT_SOURCE_OF_TRUTH.md](PROJECT_SOURCE_OF_TRUTH.md). Checklist status rinci berada di [PROGRESS_CHECKLIST.md](PROGRESS_CHECKLIST.md).

## Urutan kerja yang berlaku

### Tahap 0 — Dokumentasi dan tata kelola
**STATUS: SELESAI untuk cakupan dokumen yang tercantum di indeks sumber kebenaran.**

- Satu dokumen sumber kebenaran.
- Instruksi agent disederhanakan.
- README, roadmap, dan checklist diselaraskan.
- Dokumen lama diberi label historis/legacy agar tidak membingungkan.
- Pemeriksaan konsistensi akhir selesai; status checklist, roadmap, dan fokus briefing agent diselaraskan.

### Tahap 1 — Audit provenance aset APK
**STATUS: SEBAGIAN — pemetaan 130 alias dan pemeriksaan konversi selesai; re-hash independen 1.905 file masih terbuka.**

- [ ] Re-hash independen seluruh 1.905 file `assets/original-apk/` terhadap ZIP APK sumber.
- [x] Petakan seluruh 130 alias web di luar folder arsip ke sumber APK atau konversi browser yang terdokumentasi.
- [x] Verifikasi density/variant untuk alias inputbar yang sebelumnya belum pasti.
- [x] Dokumentasikan konversi browser nine-patch ke PNG web beserta bukti pixel RGBA.
- [x] Pertahankan audit provenance terpisah dari pemeriksaan pemakaian aset di UI runtime.

Rujukan: [APK_ASSET_AUDIT_2026-12-16.md](docs/audits/APK_ASSET_AUDIT_2026-12-16.md) dan [APK_IMPORT_GAPS.md](docs/audits/APK_IMPORT_GAPS.md).

### Tahap 2 — Pemetaan UI APK
**STATUS: SEBAGIAN — struktur native dan snapshot runtime sudah dipetakan; fidelity visual dan beberapa state/event masih terbuka.**

- [x] Petakan composer native (input + emoticon), FooterActionBar (Invite More/Attach/Send/overflow), secondary slide menu, PingMessage, dan AttachActivity.
- [x] Audit ulang runtime HEAD: composer input+emoticon, footer web tanpa tombol Send (Enter mengirim), AttachActivity pribadi berisi Camera kondisional, Gallery, dan Voice Note placeholder sesuai DEX; overflow percakapan web berisi Ping/Send placeholder/Attach/Invite More/Copy Chat.
- [x] Ekstrak `constructAttachListData`: percakapan pribadi memuat Camera kondisional, Gallery, Voice Note; mode conference hanya Voice Note. Label dan pasangan drawable dipetakan dari resource table.
- [x] Verifikasi provenance ikon Attachment yang dipakai runtime: `ic_attach_picture` dan `ic_attach_voicenote` exact-byte APK xhdpi; aset lain tetap tersimpan di arsip APK.
- [x] DEX/resource table membuktikan Camera/Gallery memakai `ic_attach_picture`, Voice Note memakai `ic_attach_voicenote`; `ic_camera`/Appointments bukan row Attachment yang teridentifikasi.
- [x] Audit DEX Attachment: Camera (kondisional) dan Gallery memakai picker; Voice Note placeholder visual tanpa izin mikrofon. Location/Contacts/File bukan row AttachActivity native.
- [x] Petakan resource native `divider_attach_list` untuk empat density dan pastikan Activity mereferensikannya; web kini memakai varian mdpi 1×2px sebagai divider.
- [x] Resolve ukuran header ActionBar dari resource table/drawable APK dan selaraskan CSS (48dp background, avatar55dp, judul20sp, nama19sp, status13sp, Quick Chat40dp).
- [ ] Bandingkan tampilan divider, header, dan avatar native/web melalui screenshot dengan density/viewport identik.
- [x] Decode struktur binary XML Activity attachment, row attachment, FooterActionBar, dan item FooterActionBar.
- [x] Decode varian `layout-v17/list_item_attach.xml`; terbukti memiliki atribut RTL start/end dan resource dimensi terpisah.
- [ ] Resolve nilai resource dimensi/background layout v17; terblokir oleh `resources.arsc` dan `res/values*/` yang tidak tersedia.
- [x] Verifikasi dimensi literal row attachment: padding 7dp; padding ikon 1/1/7dp; teks 17sp; margin atas 7dp.
- [x] Resolve resource table FooterActionBar: tinggi 64dp, padding vertikal 5dp, label 10sp, warna enabled #FFFFFF/disabled #909090; cocokkan dengan CSS preview.
- [ ] Verifikasi state pressed/disabled dan screenshot native/browser.
- [ ] Bandingkan seluruh ikon, label, urutan, state, dan interaksi dengan APK.
- [ ] Verifikasi screenshot APK dan browser pada viewport identik.
- [ ] Tentukan gap PingMessage web tanpa mengubah schema/backend yang dilindungi.
- Jangan menggunakan demo HTML lama sebagai bukti struktur native atau mengarang markup/CSS yang belum terbukti.

Rujukan teknis: [APK_SOURCE_AUDIT.md](docs/audits/APK_SOURCE_AUDIT.md).

### Tahap 3 — Implementasi terisolasi
**STATUS: SEBAGIAN — owner meminta pengerjaan pada 17 Desember 2026.**

- Navigasi lima slot, overflow percakapan (Ping, Send placeholder, Attach, Invite More, Copy Chat), ikon APK, divider/ukuran Attachment, dan Broadcast web tanpa perubahan schema sudah diimplementasikan pada branch preview.
- Broadcast mengirim satu pesan pribadi per penerima terpilih; ini adaptasi web, bukan klaim protokol Broadcast native.
- Keputusan composer owner diterapkan: tidak ada tombol Send di layar; Enter mengirim dan Shift+Enter membuat baris baru.
- Preview lampiran sebelum upload, progress XHR, pembatalan transfer, batas 10 MB, dan cleanup object saat insert metadata gagal sudah diimplementasikan.
- Login/emotikon tetap dibekukan; grup tetap placeholder.
- Static checker memuat guard untuk navigasi, Broadcast, overflow, Attachment, dan preview upload. Pemeriksaan sintaks lokal lulus.
- Pengujian browser nyata, kegagalan parsial Broadcast, upload dua akun, screenshot, dan CI sukses masih terbuka.

### Tahap 4 — Verifikasi visual dan fungsi
- Screenshot APK dan browser pada ukuran layar yang sama.
- Periksa ukuran, warna, posisi, aset, state, dan interaksi.
- Uji perilaku nyata; pemeriksaan statis/CI saja tidak cukup.
- Catat semua perbedaan adaptasi web.

### Tahap 5 — Rilis
ZIP final/deployment hanya setelah gerbang sebelumnya lulus dan pemilik memberi izin eksplisit.

## Keputusan tetap
- Branch kerja: `preview/bbm-original-ui-fixes`.
- `main` tidak disentuh.
- Login dan emotikon: freeze.
- Grup: placeholder saja.
- Tidak ada merge, rebase, deploy, atau perubahan database tanpa izin.
- Target biaya Rp0.

- [x] Periksa recursive tree lengkap untuk resource Attachment tambahan: ditemukan layout quick-action grid dan item layout API 17+ yang terpisah dari Activity Attachment ListView.
- [ ] Telusuri pemanggil, adapter, data, dan handler native untuk `view_quick_action_attachments`; belum dapat dipastikan dari layout saja.
- [x] Periksa keberadaan resource table secara menyeluruh pada Git tree HEAD; `resources.arsc` dan seluruh `res/values*/` tidak tersedia.
- [ ] Bandingkan screenshot native/browser dengan viewport, density, font scale, dan arah layout identik; screenshot sumber belum tersedia.

- [x] Temukan kembali `classes.dex` di arsip APK sumber Library dan identifikasi `AttachActivity.constructAttachListData()`.
- [x] Buktikan empat lokasi konstruksi `AttachItem` adalah cabang alternatif: conference hanya Voice Note; chat pribadi Camera kondisional, Gallery, Voice Note.
- [x] Resolve resource ID label/ikon dan handler: Camera, Gallery, Voice Note; daftar runtime web diselaraskan ke tiga row native chat pribadi.


## Implementasi fungsi lanjutan — 18 Desember 2026

**Catatan status terbaru:** bagian Tahap 3 di atas memuat catatan historis sebelum implementasi terbaru. Untuk kondisi runtime setelah commit berikut, gunakan catatan ini sebagai status yang lebih baru.

- [x] Pesan masuk pribadi: inbox Realtime menerima semua pesan masuk, bukan hanya Ping; daftar Obrolan diperbarui.
- [x] Status pesan pribadi: gunakan kolom yang sudah ada `delivered_at` dan `read_at`; penerima menandai D ketika pesan diterima dan R ketika ruang chat dibuka/aktif.
- [x] Menu percakapan Send kini memanggil pengiriman pesan nyata; composer tetap mengirim dengan Enter dan Shift+Enter untuk baris baru.
- [x] Pengaturan notifikasi web: aktif/nonaktif semua notifikasi, getar, pilihan nada Default/Ping/Senyap, dan Jangan Ganggu 30 menit/1 jam/8 jam. Preferensi disimpan lokal di browser.
- [x] Permintaan izin Notification API hanya dilakukan setelah pengguna menekan tombol di Pengaturan. Notifikasi browser tampil ketika tab tidak aktif dan izin telah diberikan.
- [x] (HISTORIS — SUDAH DICABUT) Implementasi Voice Note berbasis MediaRecorder pernah ada; keputusan owner terbaru menetapkan Voice Note sebagai placeholder saja. Seluruh kode izin mikrofon, perekaman, preview, dan upload suara telah dihapus.
- [x] Service worker cache dinaikkan ke v38.
- [ ] Uji langsung dua akun untuk pesan masuk dan status D/R; Voice Note tidak termasuk fitur aktif karena ditetapkan sebagai placeholder.
- [ ] Notifikasi tidak memakai Web Push: pesan hanya dapat diberi notifikasi saat halaman aplikasi masih terbuka/berjalan. Notifikasi ketika browser benar-benar ditutup memerlukan infrastruktur push yang belum disetujui.
- [ ] Pengaturan yang bergantung pada API/platform atau model data belum tersedia tetap diberi label jelas, bukan switch palsu: negara/waktu perangkat, status musik, keyboard action bar, privasi status teman, tambah kontak satu ketukan, pertanyaan keamanan undangan, daftar blokir, hapus riwayat, dan laporan masalah.
- [ ] Audit dan implementasi fungsi lain dilanjutkan bertahap; jangan mengubah login/emotikon yang dibekukan, grup placeholder, database/schema/RLS/auth SQL, atau production.

- [x] Pengaturan menyediakan layar daftar kontak terblokir dan aksi Buka blokir memakai tabel/policy `blocks` yang sudah ada. Pembuatan blokir baru belum diaktifkan karena policy pengiriman pesan belum menegakkan daftar blokir; tidak akan ditampilkan seolah perlindungan penuh.
- [x] Laporkan Masalah aktif dari drawer dan Pengaturan melalui tabel `reports` dan policy INSERT yang sudah ada.

- [x] Preferensi Tampilkan Bar Tindakan Dengan Keyboard kini berfungsi: saat editor pesan fokus, footer action bar mengikuti pilihan pengguna. Default nonaktif; preferensi disimpan lokal.
- [x] Cache service worker terbaru: v39.
- [ ] CI GitHub Actions untuk commit runtime terbaru belum membuat workflow run; pemeriksaan penuh scripts/check-project.mjs juga belum dapat dijalankan di container karena akses GitHub tidak tersedia. Source/syntax checks yang tersedia lulus, tetapi bukan pengganti CI.

- [x] Preferensi nada dan status izin browser diperjelas; Ping mempertahankan bunyi beep khusus, sedangkan pilihan nada mengatur notifikasi pesan biasa. Cache service worker v40.

- [x] Baris Pengaturan asli yang belum punya padanan backend/API tetap ditampilkan dengan status ketersediaan yang jelas, termasuk ikon koneksi, hapus riwayat, dan Hukum; tidak dibuat seolah-olah aktif. Cache service worker v41.



## Re-audit fidelity setelah umpan balik owner — 18 Desember 2026

Lihat `UI_FIDELITY_AUDIT_2026-12-18.md` untuk matriks bukti APK vs runtime web.

- [x] Re-audit binary XML dan DEX untuk Ping, profil sendiri, profil kontak, ActionBar, dan Settings.
- [x] Perbaiki Ping agar berbunyi saat chat penerima sedang terbuka; unlock audio dilakukan setelah interaksi pengguna. Masih perlu uji browser/Android nyata.
- [x] Susun ulang profil sendiri: avatar/nama editable di ActionBar; body hanya Detail/Pembaruan dan isi native.
- [x] Susun ulang profil kontak: avatar/nama/status di ActionBar; Detail/Pembaruan; tab update memakai status_posts; kembali ke chat sebelumnya.
- [x] FooterActionBar chat mengikuti bytecode runtime: Invite More, Attach, Send + overflow; composer tetap tanpa tombol Send. Attach membuka Activity terpisah.
- [x] Footer Activity Attachment memakai Kembali + overflow dari layout generik.
- [x] Footer generik Back+overflow ditampilkan pada profil sendiri, profil kontak, Pengaturan, dan daftar kontak terblokir; Back ekstra di ActionBar dihapus. Menu overflow khusus non-chat masih perlu dipetakan.
- [x] Pisahkan Pengaturan Notifikasi menjadi layar drill-down tersendiri, mengikuti pemisahan Activity native; kontrol notifikasi browser tetap merupakan adaptasi web.
- [ ] Tata ulang sisa layar Pengaturan agar semakin dekat dengan `activity_settings.xml`. **Status Musik tetap di-skip** sesuai permintaan owner.
- [ ] Siapkan uji akun dua sisi dan bandingkan screenshot native/browser pada viewport yang sama. Akun Auth uji baru belum dapat dibuat melalui operasi Supabase Auth Admin yang tersedia.
- [ ] Jangan klaim visual/function parity sampai uji perangkat/browser selesai.

Batas tetap: branch preview saja; tidak merge/ubah main; tidak deploy tanpa izin; tidak mengubah database/schema/RLS/Auth SQL; grup, login, dan emotikon tetap pada batas freeze yang sudah disetujui; biaya Rp0.


### Penyelesaian navigasi profile/settings dan Ping — 18 Desember 2026
- [x] Footer Back+overflow ditampilkan pada own profile, contact profile, Settings, dan daftar blokir.
- [x] Aksi Back menutup/menavigasi sesuai layar; percakapan tetap menggunakan dynamic footer DEX dan AttachActivity generic Back+overflow.
- [x] Ping audio unlock dipasang sejak page load sebelum proses auth, sehingga gesture login pertama dapat mengaktifkan Web Audio.
- [ ] Menu overflow khusus profile/settings masih disabled; perlu mapping menu native.
- [ ] Struktur isi Settings masih perlu disamakan; Status Musik tetap di-skip.
- [ ] Uji perangkat/browser nyata dan dua akun belum dilakukan.
- Cache service worker: v48.

- [x] Footer Back/overflow and Invite More/Attach/Send iconography now use CSS/glyph recreations; no new original APK image/sound files are referenced by these changes. Cache service worker v50.

- [x] ActionBar background direka ulang dengan CSS gradient `#0074BC → #0D8DC6`; quick-chat/back/busy controls memakai CSS/glyph, bukan gambar asli APK. Cache service worker v51.


## Koreksi keputusan owner dan cleanup runtime — 19 Desember 2026

- [x] Voice Note hanya placeholder: row AttachActivity tetap tampil nonaktif; kode `getUserMedia`, `MediaRecorder`, preview, upload, dan style perekam dihapus.
- [x] Group Chat hanya placeholder: tab Grup menampilkan empty state; form buat grup, buka obrolan grup, pengiriman pesan grup, render pesan grup, realtime/history handler, dan query tabel grup dihapus dari runtime.
- [x] Pengaturan Notifikasi dipindahkan dari layar Pengaturan utama ke layar drill-down tersendiri. Toggle, nada dering, Jangan Ganggu, dan permintaan izin browser tetap dipertahankan.
- [x] Static checker diperbarui untuk mencegah recorder Voice Note dan handler/database Group Chat kembali masuk.
- [x] Perbaiki cascade CSS pada row Updates: warna putih kini memakai `background-color`, sehingga drawable divider APK tidak tertimpa shorthand `background`.
- [x] GitHub Actions static checks untuk commit `278597a396ee5e177a40d3d09c412e9dca9962f2` berhasil: syntax, required assets, dan repository consistency lulus.
- [ ] Uji visual/runtime pada Android nyata, screenshot perbandingan APK-vs-web, dan pengujian dua akun masih terbuka.
- Batas tetap: branch preview saja; login/emotikon dibekukan; tidak ada perubahan Supabase/database/schema/RLS/Auth; `main` tidak disentuh; tidak ada rilis ZIP final.


## Koreksi Ping dan audit handoff — 19 Desember 2026

- [x] Dua overflow tab bar yang sebelumnya masih glyph Unicode sekarang memakai PNG: `assets/tabicons/ic_tab_taboverflow.png` dan `assets/tabbar-original/ic_tab_actionoverflow_centered.png`. Lima ikon tab utama, emotikon composer, dan Back footer sudah memakai bitmap masing-masing.
- [x] Ping bubble memakai `assets/ping/ic_item_message_ping.png`; file tersebut byte-identik dengan `assets/original-apk/res/drawable-xhdpi/ic_item_message_ping.png`.
- [x] Ping masuk memakai `assets/sounds/beep.ogg`; file tersebut byte-identik dengan `assets/original-apk/res/raw/beep.ogg`. Audio element di-unlock pada gesture pengguna pertama. Nada pesan biasa tetap memakai jalur notifikasi web.
- [x] Service worker sudah precache kedua aset Ping; cache versi v71.
- [x] Static checker kini mengharuskan kedua aset Ping, pemakaian ikon di bubble, audio beep, dan cache v71.
- [x] Pemeriksaan GitHub Actions pada commit `c32d205c857c687f40fa258328bec8daafde8d2d` lulus: JavaScript syntax, required assets, repository consistency, dan SQL transaction envelope.
- [ ] Playback Ping dan tampilan ikon masih perlu diuji di Android/browser nyata dengan dua akun.
- Catatan: perubahan hanya branch preview; tidak mengubah Supabase, database, RLS, Auth, atau `main`.


## Verifikasi pressed-state overflow kanan — 19 Desember 2026

- [x] Tombol overflow kanan mengikuti selector APK `main_tab_bar_tab_right_background`: `actionbar_highlight.png` di atas dua lapisan `main_tab_bar_tab_overflow_shadow.png`; tidak memakai outline CSS sebagai pengganti.
- [x] Static checker memeriksa aset APK tersebut dan memastikan selector `:active` memakai susunan tiga lapisan serta tidak memakai outline.
- [x] GitHub Actions pada commit `26745ffcb266905c38eb06d9b8ca67a30a0ad9e5` lulus seluruh langkah: JavaScript syntax, required app assets, repository consistency, dan SQL transaction envelope.
- [x] Cloudflare Pages preview deployment berhasil: `https://911dd8d9.bbm-nostalgia-preview.pages.dev`.
- [ ] Sentuhan/visual runtime tetap perlu dikonfirmasi di perangkat Android nyata; CI dan deployment tidak membuktikan pixel-identik.
- Batas tetap: hanya branch preview; `main`, login, emotikon, Supabase/database/schema/RLS/Auth, dan placeholder Voice Note/Group Chat tidak diubah.


## Audit AttachActivity dari APK asli — 19 Desember 2026

- [x] Arsip APK `BBM_apkasli.zip` berhasil dibaca: `classes.dex`, `activity_attach.xml`, `list_item_attach.xml`, dan selector `list_item_default_background.xml` diperiksa langsung.
- [x] DEX mengonfirmasi daftar private AttachActivity: Camera (hanya jika fitur kamera tersedia), Gallery, dan Voice Note. Camera/Gallery memakai `ic_attach_picture`; Voice Note memakai `ic_attach_voicenote`. String Indonesia asli cocok dengan label Camera/Gallery/Voice Note yang sudah ada di web.
- [x] Geometri baris tetap: padding 7dp, ikon 37.5dp pada xhdpi, teks 17sp. Tidak mengubah struktur tiga baris yang sudah disepakati; Voice Note tetap placeholder non-fungsional.
- [x] Divider web sekarang memakai `res/drawable-mdpi/divider_attach_list.png` asli dengan tinggi 2dp; garis CSS 1px buatan dihapus.
- [x] State tekan baris mengikuti selector APK: `holo_blue_light` (#33b5e5), stroke `selection_and_info` (#00a8df), inset bawah 1dp.
- [x] Static checker diperbarui untuk menjaga divider dan pressed-state native. GitHub Actions pada commit `ba7ef09f13b934dd6765ca7d9cdeee25e72f3905` lulus seluruh langkah: syntax, required assets, repository consistency, dan SQL envelope.
- [x] Cloudflare Pages preview deployment sukses: `https://3551dc26.bbm-nostalgia-preview.pages.dev`.
- [ ] Uji sentuh/visual di perangkat Android nyata tetap terbuka; deployment dan CI tidak menggantikan QA visual langsung.
- Batas tetap: hanya branch preview; login, emotikon, Supabase/database/schema/RLS/Auth, `main`, dan placeholder Voice Note/Group Chat tidak diubah.


## Konsistensi font sistem Android — 19 Desember 2026

- [x] `contact-profile.css` dan `settings-screen.css` tidak lagi memaksa Arial; keduanya memakai `Roboto, "Droid Sans", sans-serif`, sesuai sans-serif sistem Android pada APK.
- [x] Layar login/setup sengaja tidak disentuh; pengecualian font di `.bbm-setup-screen` tetap dipertahankan.
- [x] Static checker kini menjaga agar profil kontak dan Settings tidak kembali menimpa font Android dengan Arial.
- [x] GitHub Actions pada commit `ada7761fe4af12d3bc9c1a6350606430bdce54f7` sukses: syntax, required assets, repository consistency, dan SQL envelope.
- [x] Cloudflare Pages preview deployment sukses: `https://698aa413.bbm-nostalgia-preview.pages.dev`.
- [ ] QA visual di Android nyata tetap terbuka.
- Batas tetap: hanya branch preview; login, emotikon, Supabase/database/schema/RLS/Auth, dan `main` tidak diubah.
