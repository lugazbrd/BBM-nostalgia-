# BBM Nostalgia — Pegangan Proyek (Sumber Kebenaran)

Terakhir dirapikan: 17 Desember 2026  
Repository: `lugazbrd/BBM-nostalgia-`  
Branch kerja: `preview/bbm-original-ui-fixes`

## Keputusan visibilitas repository — 18 Desember 2026

- Repository GitHub `lugazbrd/BBM-nostalgia-` berstatus **PUBLIC** atas keputusan sadar pemilik.
- Tujuan keputusan: memakai alokasi GitHub Actions untuk repository publik dan menghindari batas menit bulanan yang berlaku saat repository private. Ini bukan izin untuk mengubah branch utama, merge PR, atau melakukan deployment production.
- Keputusan ini secara eksplisit **meng-override** catatan/instruksi historis yang meminta repository tetap private atau melarang repository dibuat public. Catatan lama dipertahankan sebagai histori, bukan aturan aktif.
- Pemilik melaporkan audit Claude terhadap 933 commit git history dan file saat ini tidak menemukan secret/service_role key/password literal yang pernah di-commit serta tidak menemukan binary APK asli (`classes.dex`/`resources.arsc`) ter-track. Pernyataan hasil audit ini dicatat sebagai laporan pemilik; jangan memperluasnya menjadi klaim bahwa risiko publikasi nol.
- Tetap jangan pernah memasukkan secret, password, token privat, atau Supabase `service_role` ke repository/frontend. Public publishable key memang berbeda dan boleh digunakan di browser sesuai desain Supabase.

Dokumen ini adalah titik masuk utama untuk pemilik proyek dan AI agent. Jika catatan historis atau dokumen lama bertentangan dengan dokumen ini, ikuti dokumen ini. Bukti rinci tetap disimpan pada audit terkait.

## 1. Tujuan proyek

Membuat port web BBM Android klasik berdasarkan APK sumber yang diberikan. Bukan remake bebas dan bukan simulasi. Aset, struktur, warna, ukuran, ikon, suara, dan perilaku UI harus ditelusuri ke APK. Jangan mengarang pengganti jika sumber belum ditemukan.

Backend/auth/database/security boleh memakai adaptasi web yang diperlukan. Setiap perbedaan dari aplikasi Android harus dicatat sebagai adaptasi platform, bukan diklaim identik dengan BBM asli.

## 1A. Prioritas terbaru pemilik — 22 Desember 2026

Fokus pengerjaan saat ini adalah menyelesaikan port web BBM Android klasik dengan fidelity setinggi mungkin sebelum masuk ke audit keamanan. Urutan wajib:

1. Audit layar dan perilaku APK terhadap runtime web berdasarkan XML, DEX, resource table, aset, dan bukti yang ada di repo.
2. Perbaiki UI/penempatan/warna/ukuran/logo/ikon/suara serta fungsi profil, PIN, chat, emotikon, dan Pengaturan hanya jika sumbernya terbukti.
3. Pertahankan Grup sebagai placeholder; jangan membuat fungsi grup.
4. Setelah audit UI/fungsi selesai, lakukan audit keamanan menyeluruh sebelum rilis/deploy.
5. Jangan deploy atau membuat rilis sebelum audit keamanan, pengujian, dan persetujuan eksplisit pemilik.

### Aset asli APK

Pemilik secara eksplisit meminta aset asli dari APK sumber dipakai pada port web bila tersedia dan cocok. Instruksi terbaru ini menggantikan catatan lama yang menahan penggunaan media APK pada pass sebelumnya. Tetap wajib:
- Cocokkan nama resource, density, hash, dimensi, dan konteks penggunaan sebelum memasang aset.
- Jangan menggambar ulang atau membuat pengganti jika aset asli yang tepat belum ditemukan; tandai **BELUM DIVERIFIKASI**.
- Bedakan aset yang ada di APK, tersalin ke repo, dipakai runtime, dan lolos uji visual.
- Permintaan pemilik untuk memakai aset pada proyek tidak membuktikan lisensi redistribusi publik; tinjau hak merek/aset pada gerbang rilis.

### Fitur pemilik yang diminta

- Centang biru khusus pemilik; tidak boleh dapat diberikan sendiri oleh user lain dan bukan endorsement resmi BlackBerry.
- Setiap akun baru otomatis menjadi teman dua arah dengan akun pemilik, dan hubungan tampil real-time pada kedua sisi.
- Implementasi kedua hal ini **BELUM DIVERIFIKASI** pada runtime. Migration owner badge yang ada bukan bukti badge sudah ditampilkan atau owner sudah diaktifkan. Jangan mengubah database/RLS sebelum audit UI inti dan persetujuan ruang lingkup backend.

### Review audit Claude

Temuan teknis APK/Shunt dari Claude sudah ditinjau dan dirangkum pada `CLAUDE_APK_AUDIT_REVIEW.md`. Temuan tersebut adalah konteks transport APK, bukan alasan mengubah proyek aktif menjadi APK. ShuntBroker memakai TCP plaintext dan tidak boleh diekspos ke internet. Temuan transport/sertifikat masuk ke tahap keamanan setelah pekerjaan UI/fungsi, bukan diimplementasikan pada web sekarang.

### Audit Settings dan perbaikan DND — 22 Desember 2026

- Binary XML `activity_settings.xml` didekode langsung dari resource APK. Row pertama adalah identitas BlackBerry ID dengan dua TextView dan ImageButton `onEditBlackberryIDClicked`; bukan row PIN. String table untuk label dan pemetaan semua kontrol belum tersedia di subset resource, sehingga jangan mengarang label atau callback.
- Runtime Settings web masih belum 1:1. Row PIN + Salin PIN di Settings adalah gap yang tercatat; PIN tetap tersedia di Profil Saya. Jangan mengganti row dengan email yang disebut BBID tanpa bukti.
- Pemeriksaan langsung `showSettings()` mengonfirmasi markup runtime memang merender `profile.pin` dan tombol Salin PIN pada posisi row BBID native. Komentar `settings-screen.css` yang sebelumnya mengklaim ukuran/warna/style terverifikasi dari `resources.arsc` sudah dikoreksi karena resource table tidak tersedia pada subset repo. Tidak ada penggantian identitas spekulatif.
- Opsi DND `Sedang aktif` yang sebelumnya dapat dipilih sebagai no-op saat timer mati kini dinonaktifkan/disembunyikan. Status aktif hanya ditampilkan saat timer benar-benar berjalan.
- `scripts/check-project.mjs` mengunci perilaku tersebut; cache service worker v73. Parse V8 lulus, browser test dan full CI masih belum terverifikasi.

### Bug runtime yang diperbaiki — 22 Desember 2026

- `startProfileStatusRefresh(userId)` sebelumnya dipanggil oleh `showChats()` tetapi tidak didefinisikan, sehingga pemuatan Obrolan menampilkan error ReferenceError.
- Fungsi refresh status kontak berkala dan lifecycle stop saat ganti akun/logout ditambahkan pada branch preview.
- Static checker diberi guard untuk memastikan fungsi dan cleanup tetap ada.
- Commit: `f96dc4fa3e70595f91fff404dbb49ff482a64a9a` dan `516d6fb7c47eef3fb851ee56f76c43c34d013eed`. Parse JavaScript lulus; uji browser nyata masih belum dilakukan.

## 2. Aturan kerja wajib

1. **Hanya branch `preview/bbm-original-ui-fixes`. Jangan pernah mengubah `main`.**
2. Jangan merge, rebase, force-push, atau menyamakan branch dengan `main` tanpa izin eksplisit.
3. Jangan deploy preview/production tanpa izin eksplisit.
4. Jangan mengubah Supabase, migrasi, data, RLS, fungsi database, `config.js`, `_headers`, workflow CI, atau secret saat tugas audit/dokumentasi.
5. Jangan mengubah login yang sudah disetujui pemilik tanpa izin eksplisit. Pada 18 Desember 2026 pemilik memberi izin terbatas untuk memperbaiki alur login yang rusak; jangan melakukan redesign atau mengubah backend Auth.
6. Jangan mengubah emotikon/picker yang sudah disetujui pemilik. Emotikon dibekukan.
7. **Grup hanya placeholder.** Jangan membuat CRUD grup, chat grup, undangan, detail/info grup, atau mengaktifkan fitur grup.
8. Jangan mengubah fitur atau UI di luar ruang lingkup yang secara eksplisit diminta.
9. Jangan menyebut sesuatu "asli", "cocok", "selesai", atau "terverifikasi" tanpa bukti yang sesuai.
10. Bedakan empat status: (a) ada di APK, (b) tersalin ke repository, (c) dipakai oleh runtime web, (d) lolos uji visual/fungsi. Keempatnya bukan hal yang sama.
11. Jika informasi belum dibuktikan, tulis **BELUM DIVERIFIKASI**. Jangan mengisi kekosongan dengan perkiraan.
12. Setiap perubahan harus kecil, terisolasi, dan memiliki commit sendiri. Laporkan file, alasan, bukti, dan SHA commit.
13. Tidak ada pengeluaran: jangan mengaktifkan billing, upgrade, layanan berbayar, atau domain berbayar. Jika sesuatu membutuhkan biaya, berhenti dan tanya pemilik.

## 3. Keputusan pemilik yang tidak boleh dibuka ulang

- Login: UI/flow yang disetujui tetap dipertahankan. Pengecualian terbatas: pemilik secara eksplisit mengizinkan pemulihan handler login, storage sesi, dan alur pemulihan password pada 18 Desember 2026. Tidak ada izin mengubah konfigurasi/backend Auth, database, atau RLS.
- Emotikon: sudah disetujui pemilik; freeze.
- Grup: placeholder saja; jangan diaktifkan.
- Branch kerja: `preview/bbm-original-ui-fixes`.
- `main`: tidak disentuh.
- Belum ada izin untuk deploy, merge, atau mengubah database.

## 4. Status teknis yang diketahui

### Aset APK
- Arsip APK sumber: `BBM_apkasli.zip`, ukuran 13,291,210 byte.
- Paket ekstraksi: 1.905 file di bawah `res/` dan `assets/`; pemeriksaan langsung terhadap ZIP sumber menemukan paket ekstraksi identik byte demi byte.
- Di branch preview, seluruh 1.905 destination path yang tercantum pada `assets/original-apk/IMPORT_SHA256SUMS.csv` ditemukan di Git tree.
- Hash source/destination dalam manifest sama pada seluruh baris. Pada 17 Desember 2026, seluruh 1.905 file sumber dihitung ulang sebagai Git blob SHA-1 dari byte ZIP APK, lalu dibandingkan dengan blob SHA pada Git tree branch preview: 1.905 cocok, 0 hilang, 0 mismatch. Re-hash independen repository kini **SELESAI**; rincian metode ada di `APK_ASSET_AUDIT_2026-12-16.md`.
- Audit 130 alias web: 125 mempunyai Git blob SHA identik dengan sumber di `assets/original-apk/`; 2 bubble chat adalah konversi nine-patch browser. `assets/inputbar/attach.png` telah dipulihkan byte-identik dari drawable xhdpi APK (blob SHA sumber = hasil). Dua background inputbar terbukti merupakan crop konten dari nine-patch mdpi setelah border 1 px dibuang; pixel RGBA keduanya identik dengan alias web. File background tidak perlu diubah. Pemeriksaan independen seluruh 1.905 Git blob repository terhadap byte ZIP APK selesai: 1.905 cocok, 0 hilang, 0 mismatch. Rincian ada di `APK_ASSET_AUDIT_2026-12-16.md`.
- Lihat `APK_ASSET_AUDIT_2026-12-16.md` dan `APK_IMPORT_GAPS.md`.

### UI dan fungsi
- Port UI belum dinyatakan final; belum ada verifikasi visual menyeluruh berdampingan antara APK dan browser.
- APK: composer berisi input + tombol emotikon; FooterActionBar memiliki Invite More, Attach, Send, dan overflow; secondary slide menu memuat Ping serta aksi percakapan lain; Attach membuka Activity/list terpisah.
- Runtime HEAD yang diperiksa: composer berisi input lalu emotikon; FooterActionBar web memuat Back, Invite More, Attach, dan overflow (Send layar dihapus sesuai keputusan owner; Enter mengirim); Attach membuka layar/list lampiran dengan tiga row native untuk chat pribadi: Camera kondisional, Gallery, Voice Note; overflow percakapan memuat Ping, Send (placeholder), Attach, Invite More, dan Copy Chat.
- Navigasi bawah web mengikuti keputusan owner terbaru: tujuh slot (overflow kiri, Undangan, Pembaruan, Obrolan, Kontak, Grup, overflow kanan); tidak ada tujuan tab di drawer. Overflow percakapan sudah multi-aksi, tetapi popup web belum terbukti setara secara struktur/animasi dengan secondary slide menu APK.
- Detail profil kontak kini memiliki layar runtime yang dibuka dari header kontak di percakapan; stylesheet sudah ditautkan, avatar 55dp dan area status dirender, serta tersedia tombol kembali ke obrolan. Implementasi memakai field profil yang sudah ada dan tidak menambahkan kolom/database. Screenshot parity penuh dengan APK masih belum diverifikasi.
- DEX APK dan resource table telah dipetakan: AttachActivity chat pribadi menampilkan Camera (kondisional), Gallery, Voice Note; mode conference hanya Voice Note. Camera dan Gallery memakai `ic_attach_picture`, Voice Note memakai `ic_attach_voicenote`. Runtime web mengikuti tiga row chat pribadi; Camera tetap ditampilkan karena browser tidak menyediakan pemeriksaan hardware setara tanpa API/izin tambahan. Location/Contacts/File tetap tersimpan sebagai aset APK tetapi bukan row native Activity ini. Struktur binary XML native: ListView dengan row RelativeLayout + ImageView + TextView.
- Resource table APK mengonfirmasi FooterActionBar tinggi 64dp, padding vertikal item 5dp, label BottomActionBar 10sp, warna enabled #FFFFFF dan disabled #909090. Drawable action `invite_more`/`attach`/`send_message` berukuran mdpi 40×40 dan xhdpi 81×81 (≈40dp); CSS preview memakai 40×40px, 64px tinggi, padding 5px, label 10px. Header ActionBar juga dipetakan: background 48dp, avatar 55dp, judul 20sp, nama kontak 19sp, status 13sp, nama profil 16sp, Quick Chat ≈40dp dengan margin 10/7dp. CSS preview telah diselaraskan. State pressed/disabled dan parity screenshot masih perlu diuji. Baris attachment memakai padding 7px, margin ikon 1/7/0/1px, teks 17px dan margin atas 7px. Web memakai divider APK mdpi 1×2px; ikon `ic_attach_picture` dan `ic_attach_voicenote` xhdpi 75×75 dipetakan ke 37.5px. Screenshot visual tetap diperlukan.
- Ping web menyimpan `message_type: 'ping'` pada tabel `messages`; ini belum setara dengan native `BbmdsModel$Msg.pingMessage(...)` / protocol `PingMessage`. Jangan mengklaim protokol atau throttle native sudah diterapkan.
- Sebagian nilai CSS masih perkiraan/placeholder. Gunakan audit APK untuk membedakan fakta dan asumsi. Rincian koreksi runtime ada di `APK_SOURCE_AUDIT.md`.

### CI
- Run `BBMate static checks` pada commit `5b7a43d40ed57a03a6ae2232a8d14ad1c88e9381` (run `49885280209`, job `syntax` / `153731428818`) berstatus **failure**. Pengambilan log menghasilkan `BlobNotFound` 404; penyebab kegagalan **BELUM DIVERIFIKASI**. Jangan simpulkan mismatch versi cache sebagai penyebab tanpa log.
- Run `BBMate static checks` pada commit `bf10058dba6a0e87566419e2c8543b207f92216f` (run `49981856445`, job `syntax` / `154064559588`) juga berstatus **failure**; job tidak menyediakan steps dan unduhan log menghasilkan `BlobNotFound` 404. Penyebab run terbaru **BELUM DIVERIFIKASI**. Pemeriksaan sintaks statis lokal untuk `bbm.js` dan `scripts/check-project.mjs` lulus, tetapi ini bukan pengganti CI.
- Run `BBMate static checks` pada commit `d0a694645a5abcf6b8c19d50e8a2c388a9c1e8b1` (run `49982290951`, job `syntax` / `154065973888`) juga **failure**; job tidak menyediakan steps dan unduhan log kembali `BlobNotFound` 404. Penyebab **BELUM DIVERIFIKASI**; pemeriksaan sintaks statis lokal lulus, tetapi bukan pengganti CI.
- Jangan mengklaim CI hijau sampai ada run sukses yang terverifikasi pada commit terbaru.
- Verifikasi terbaru 18 Desember 2026: branch preview HEAD `3a202a6f98bd37bcee46b8da4c2ba4aae26a31fd`; run PR `50218813534` (#1889) untuk commit HEAD berstatus **failure**, job `syntax` berakhir dengan `runner_id: 0`, `runner_name` kosong, dan `steps: []`. Ini adalah run pada HEAD terkini yang diperiksa, bukan hanya run commit lama. Workflow memakai `concurrency` dengan `cancel-in-progress: true`, tetapi belum ada bukti bahwa run HEAD ini dibatalkan oleh run berikutnya; kesimpulan bahwa concurrency penyebabnya **BELUM TERBUKTI**. Karena tidak ada steps, pemeriksaan kode belum terbukti berjalan. Lihat run GitHub untuk status terbaru sebelum menyimpulkan penyebab.

### Branch
- Branch preview pernah tercatat divergen dari `main`. Jangan merge/rebase atau mengubah `main` sebagai bagian dari pekerjaan dokumentasi.

## 5. Urutan kerja

**Tahap 0 — Dokumentasi dan tata kelola (SELESAI untuk cakupan dokumen yang tercantum pada indeks).**
Aturan, keputusan pemilik, status terkini, dan indeks dokumen sudah disatukan. Dokumen lama yang berpotensi disalahartikan sebagai instruksi aktif sudah diberi label historis/legacy. Konsistensi status antara sumber kebenaran, checklist, roadmap, dan briefing agent sudah diperiksa dan diselaraskan.

**Tahap 1 — Audit provenance aset (SELESAI untuk inventaris dan hash yang tercatat).**
- Pemetaan seluruh 130 alias web ke sumber APK/konversi browser dan verifikasi pixel konversi yang tercatat sudah selesai.
- Re-hash independen seluruh 1.905 Git blob repository terhadap byte ZIP sumber: 1.905 cocok, 0 hilang, 0 mismatch.
- Gap yang masih terbuka adalah pemetaan UI dan verifikasi visual pada Tahap 2/4, bukan provenance 1.905 aset.

**Tahap 2 — Pemetaan UI dari APK.**
- Petakan layout, menu, selector, drawable, string, dimensi, dan perilaku yang relevan.
- Tandai setiap nilai yang belum terbukti.
- Jangan menyalin demo HTML lama sebagai bukti layout native.

**Tahap 3 — Implementasi UI terisolasi.**
Hanya setelah sumber dan target layar terbukti serta pemilik meminta pengerjaan. Login/emotikon tetap dibekukan; grup tetap placeholder.

**Tahap 4 — Verifikasi.**
Bandingkan screenshot APK dan browser pada ukuran layar yang sama; uji perilaku aktual. CI statis saja tidak cukup.

**Tahap 5 — Rilis.**
ZIP final/deploy hanya setelah seluruh gerbang disetujui pemilik dan ada izin eksplisit.

## 6. Indeks dokumen

| Dokumen | Kegunaan | Status |
|---|---|---|
| `PROJECT_SOURCE_OF_TRUTH.md` | Aturan, keputusan pemilik, status, urutan kerja | **Utama** |
| `README.md` | Ringkasan proyek dan cara menemukan dokumen | Aktif |
| `AGENT_BRIEFING.md` | Instruksi singkat untuk AI/coding agent | Aktif; harus selaras dengan dokumen utama |
| `PROGRESS_CHECKLIST.md` | Daftar status kerja aktual | Aktif |
| `ROADMAP.md` | Urutan tahap berikutnya | Aktif |
| `APK_ASSET_AUDIT_2026-12-16.md` | Bukti inventaris dan pemeriksaan aset | Aktif; sebagian belum selesai |
| `APK_IMPORT_GAPS.md` | Daftar gap import aset | Aktif |
| `APK_SOURCE_AUDIT.md` | Bukti decode layout/menu/bytecode APK | Audit teknis; baca sebagai bukti, bukan instruksi umum |
| `HARDCORE_UI_FIDELITY_2013.md` | Kriteria fidelity dan batasan port | Referensi teknis; keputusan pemilik terbaru tetap menang |
| `BBM_REFERENCE_AUDIT.md` | Referensi sejarah dan perbandingan fitur | Historis/referensi, bukan spesifikasi implementasi |
| `CLAUDE_APK_AUDIT_REVIEW.md` | Review temuan transport/Shunt dari audit Claude dan dampaknya pada proyek web | Referensi teknis; bukan instruksi pivot ke APK |
| `bbmate-ui-README.md` | Catatan paket UI lama | **Legacy**; jangan jadikan status runtime terkini |
| `bbmate-ui-INSTRUKSI_UNTUK_CHATGPT.md` | Instruksi integrasi dari paket UI lama | **Legacy/superseded**; jangan ikuti task list lama |
| `DEPLOY.md` | Informasi deployment | Referensi saja; deploy tetap butuh izin pemilik |

## 7. Aturan membaca catatan lama

Dokumen audit lama dipertahankan untuk jejak bukti. Catatan lama tidak otomatis benar untuk kondisi branch saat ini. Jika ada pertentangan:
1. Keputusan pemilik di dokumen ini menang.
2. Bukti terbaru yang dapat diverifikasi menang atas asumsi/catatan lama.
3. Catatan lama jangan dihapus diam-diam; beri label koreksi atau superseded.
4. Jangan mengubah fitur hanya karena menemukan rekomendasi di dokumen historis.

## 8. Format laporan pekerjaan

Setiap task dilaporkan dengan:
- Ruang lingkup dan file yang disentuh.
- Fakta yang sudah diverifikasi.
- Hal yang belum diverifikasi.
- Commit SHA.
- Dampak pada branch/CI.
- Konfirmasi eksplisit bahwa `main`, database, login, emotikon, grup placeholder, dan deployment tidak disentuh jika memang demikian.

- Catatan audit Attachment yang lebih lama merekam implementasi sebelum pemetaan DEX selesai. Runtime HEAD sekarang mengikuti AttachActivity native untuk chat pribadi: Camera kondisional dan Gallery memakai file picker dengan ikon `ic_attach_picture`; Voice Note adalah placeholder visual tanpa pemanggilan/izin mikrofon. Location/Contacts/File bukan row native Activity ini. Jangan memakai uraian enam opsi pada bagian historis `APK_SOURCE_AUDIT.md` sebagai gambaran runtime HEAD.


### Attachment divider evidence and implementation correction — 17 December 2026

The native Attachment Activity explicitly uses APK resource `divider_attach_list` (ldpi/mdpi/hdpi/xhdpi variants). The earlier audit note saying web `.bbm-attach-item` rows had no explicit divider became stale after the preview implementation. Current `attach-picker.css` applies `assets/original-apk/res/drawable-mdpi/divider_attach_list.png` as a horizontally repeated bottom background on each row. This closes the known structural CSS gap; it does **not** establish screenshot-level visual parity. The `layout-v17/list_item_attach.xml` variant has been decoded and contains RTL-aware start/end attributes; its resource-backed dimensions/background remain unresolved.


### API 17+ Attachment row variant — 17 December 2026

The APK contains a decoded `layout-v17/list_item_attach.xml` variant with explicit RTL-aware `start/end` positioning and padding. Its dimensions/background are resource references that cannot be resolved without the missing resource table. The base layout's literal measurements must not be presented as verified v17 values. No runtime change is authorized by this evidence note.

## 9. Implementasi runtime atas permintaan owner — 17 Desember 2026

- Navigasi bawah lima slot dipulihkan; Undangan/Pembaruan tetap di drawer.
- Overflow percakapan diperluas ke Ping, Send (placeholder), Attach, Invite More, dan Copy Chat; menu tetap adaptasi popup web dan belum diklaim sama dengan secondary slide menu native.
- Broadcast ditambahkan sebagai adaptasi web: pengguna memilih kontak accepted dan tiap penerima mendapat pesan pribadi tersendiri melalui tabel `messages`. Tidak ada perubahan database/schema/RLS. Retry melewati penerima yang terkonfirmasi berhasil; jika koneksi terputus saat request, hasil penerima tersebut mungkin ambigu dan perlu diperiksa manual sebelum retry.
- Ikon Broadcast, Send, dan Copy Chat memakai drawable APK yang terdaftar dalam manifest import. Attachment list memakai divider APK mdpi dan ukuran ikon yang mempertimbangkan density sumber.
- AttachActivity web untuk percakapan pribadi mengikuti DEX APK: Mengambil Gambar (hanya jika perangkat mendukung kamera), Pilih dari Galeri, dan Catatan Suara. Camera dan Gallery memakai drawable `ic_attach_picture`; Voice Note memakai `ic_attach_voicenote` dan tetap placeholder tanpa izin mikrofon. Location, Contacts, dan File bukan row AttachActivity native; asetnya tetap disimpan di `assets/original-apk/`, bukan dipaksakan ke daftar ini.
- PIN, salin PIN, presence, personal message, dan status feed tetap memakai implementasi yang sudah ada; belum ada uji browser baru pada putaran ini.
- Pemeriksaan sintaks `bbm.js` dan `scripts/check-project.mjs` lulus. CI runner masih terblokir kebijakan billing; tidak ada klaim CI sukses.
- Tidak dilakukan perubahan `main`, database/Supabase, login, emotikon, grup placeholder, workflow, konfigurasi, secret, atau deployment.



### Audit tampilan daftar Chats — 17 Desember 2026
Resource `list_item_chat.xml`, style `ListItemAvatar`/`ListItemTitleField`/`ListItemSubtitleField`, dan `resources.arsc` membuktikan avatar 55dp persegi (margin kanan 3dp), Busy 14dp (offset atas 10dp), judul 19sp, subjudul 16sp, tanggal 12sp (margin 5dp/4dp), row padding kanan 10dp/bawah 1dp, serta selection #00A8DF. `chat-list.css` pada branch preview telah diselaraskan dan static checker mengunci ukuran utama. Divider dan background normal/pressed masih provisional; screenshot native/browser belum tersedia. Bukti rinci ada di `APK_SOURCE_AUDIT.md`.

**Koreksi divider daftar Chats:** `0x7f020298` adalah `list_item_default_divider`; `chat-list.css` kini memakai nine-patch mdpi asli pada sisi bawah row dan checker memverifikasinya. Selector background normal/pressed/activated masih terbuka untuk audit state/pixel.


### Contacts dan drawer fidelity — 17 Desember 2026
Resource APK membuktikan Contacts memiliki SearchEditText 56sp, ListHeaderView 18sp/8sp, GridView 3 kolom dengan spacing 2dp, serta ListView alternatif dengan avatar 55dp, Busy 14dp, title 19sp dan subtitle 16sp. Grid label 13sp dengan overlay #A0000000. Drawer memakai row 55dp, icon container 55dp, icon 35dp, title/subtitle 22sp/14sp, padding kanan 10dp dan warna #101010/#282828/#FFFFFF/#909090. Runtime preview menyelaraskan search-bar.css dan slide-menu.css, mengganti ikon menu ke drawable APK ic_mainmenu_*, dan menambah static guards. Selector pressed dan screenshot parity masih terbuka; rincian bukti di APK_SOURCE_AUDIT.md.


### MainTabBar fidelity — 17 Desember 2026
`view_main_tab_bar.xml` dan resource table menetapkan tinggi 62.5dp; tab utama weight 1/margin kanan 1dp; ikon offset 12dp; label margin bawah 8dp; ikon xhdpi 28.5dp (Chats/Contacts), 31.5×26dp (Groups), 40.5dp (overflow kiri), 4×17dp (overflow kanan). Gradien nonaktif #313131→#252525, aktif #3D3D3D→#323232; pressed states memakai PNG APK yang berbeda untuk tombol kiri dan tab reguler. `bottom-nav.css` telah diselaraskan dan static checker mengunci ukuran/warna/aset. Screenshot parity belum dilakukan; rincian di `APK_SOURCE_AUDIT.md`.


### Invite list row fidelity — 17 Desember 2026
`list_item_invite.xml` membuktikan avatar 55dp dengan margin kanan 10dp; row padding kanan 10dp/bawah 1dp; title 19sp dengan tinggi 25dp dan margin atas 5dp; tanggal 12sp dengan margin kiri 5dp/atas 4dp; greeting 16sp. `invite-list.css` telah diselaraskan dan menggunakan divider native. Tombol Terima web tetap merupakan tambahan fungsional, bukan bagian dari layout APK yang diaudit. Rincian ada di `APK_SOURCE_AUDIT.md`.


### Status feed fidelity — 17 Desember 2026
Feed pembaruan memakai avatar 55dp, jarak avatar 10dp, row padding kanan 10dp/bawah 1dp, teks 14sp, tanggal 12sp dan divider 9-patch asli. Riwayat pembaruan profil memakai padding horizontal 10dp/bawah 8dp, teks 14sp, tanggal 12sp, margin atas 4dp. CSS dan static checker telah diselaraskan; screenshot parity belum diverifikasi. Rincian dicatat di `APK_SOURCE_AUDIT.md`.


### Profile and contact-detail geometry correction — 17 December 2026

A re-check of the native fragment_profile_details.xml and fragment_own_profile_details.xml layouts found CSS values that had incorrectly halved dp dimensions. Preview CSS now uses 7dp vertical / 10dp horizontal contact-detail padding, a 1dp divider, 10dp own-status padding, 15dp status-input spacing, and 7dp vertical own-profile name margin. Text sizes already expressed in sp were left unchanged. Static guards were added. Screenshot-level parity remains unverified.


### Invite PIN label typography correction — 17 December 2026

The APK `InvitePinLabel` style specifies 16sp. The preview form label had been rendered at 11px despite its source comment; it is now 16px at default font scale, with a static guard. This is the add-contact-by-PIN form, not a self-PIN display screen. Screenshot parity remains unverified.


## Catatan koreksi terbaru — profil kontak (17 Desember 2026)
- Struktur `fragment_profile_details.xml` sudah dibaca dari APK: baris mood/pesan pribadi terpisah dari baris ketersediaan, lalu ada wadah lokasi/zona waktu.
- Implementasi web memisahkan pesan pribadi dari status ketersediaan (`Sibuk`/`Tersedia`) dan membuka kembali konten profil yang sebelumnya masih tersembunyi setelah keluar dari layar chat.
- Data lokasi/zona waktu belum tersedia pada record kontak saat ini; tidak dibuat-buat dan tidak meminta izin lokasi.
- Tombol nama/avatar di action bar sudah mendapat reset gaya tombol browser dan indikator fokus keyboard.
- Pemeriksaan visual terhadap screenshot perangkat dan parity penuh masih belum dilakukan.


### Secondary slide-menu selector and ActionBar cross-check — 17 December 2026

- Native `list_item_slidemenu_action_background.xml` selector: default transparent; pressed state uses `selection_and_info` (`#00A8DF`) with a 1dp bottom inset. This is distinct from the regular drawer row selector, which uses a 2dp blue outline while pressed. Preview `attach-picker.css` now maps the action-row active state to the native blue fill/inset; `scripts/check-project.mjs` has a static guard. This confirms only the pressed-state treatment, not the secondary panel's width, placement, animation, item ordering, or screenshot parity.
- Native ActionBar layouts cross-checked: contact/profile avatar dimension 55dp; contact title style 19sp; secondary status 13sp; generic title 20sp; own-profile name 16sp. Current preview mappings match these values at default browser scale.
- `view_back_button.xml` is a separate compound Back control (70dp root with icon, 10sp label and divider). It does not prove the dimensions of the top-header `.bbm-actionbar-back`; that mapping remains unresolved and must not be changed by assumption.
- The secondary menu's `view_secondary_slide_menu.xml` is an empty FrameLayout; panel geometry appears to be populated dynamically. Do not substitute the main drawer's `fragment_slide_menu.xml` measurements as proof for the secondary action menu. Next evidence needed: decode the relevant DEX methods and/or obtain native screenshots at a known viewport/density before structural CSS changes.
- No screenshot comparison, browser test, CI success, deployment, `main` change, or database/auth change is claimed by this note.


## Full project recheck — 18 December 2026

### Repository and PR state
- Audited preview HEAD: `336bc3522a89d06d9c20d01ccaffbaf3feff2bca`.
- PR #14 remains open, draft, and unmerged; base is `main`. GitHub reports 6,528 changed files (22,801 additions / 1,189 deletions).
- Compare against current `main` reports a divergent history: preview is 629 commits ahead and 2 behind; merge base is `dd7c51a14635da78bdf89629d542539be87c0e6e`. Do not merge, rebase, force-push, or retarget without explicit owner approval.
- `.github/workflows/static-checks.yml` is modified relative to `main`. Workflow files are protected; do not further change or merge this workflow without explicit owner review. No workflow file was changed in this audit.

### Static checks performed from the GitHub branch snapshot
- JavaScript parse checks: `bbm.js`, `config.js`, and `sw.js` passed using a source parser check. `manifest.webmanifest` parsed as valid JSON.
- All 25 local stylesheet/script references extracted from `index.html` resolve to tracked paths.
- All 33 required `test -f` paths listed by the static-check workflow exist in the branch tree; all four workflow negative-path checks are also satisfied.
- The service-worker shell list contains 33 entries; all referenced paths exist, with `./` correctly representing the site root/index.
- `config.js` contains a public Supabase client key and no detected service-role/secret-key pattern. `_headers` includes CSP, nosniff, Referrer-Policy, frame denial, HSTS, and restrictive Permissions-Policy. This source inspection is not a runtime security/RLS audit.
- Git tree contains 6,558 tracked blobs. APK asset verification previously recorded above remains the source for the 1,905 APK-import integrity claim.

### CI result — current preview HEAD
- GitHub Actions run `50121927356` (`BBMate static checks`, PR event) completed with conclusion `failure`.
- The run exposes one `syntax` job but zero step records; the job-log endpoint returns `BlobNotFound` (404). Combined commit statuses are empty. Therefore the actual failure cause is **BELUM DIVERIFIKASI**; do not attribute it to application syntax, billing, or a particular workflow command without logs.
- The source-level parse and path checks above are not a substitute for a successful CI run.

### Group freeze consistency finding
- Runtime `loadGroups()` currently renders only the approved placeholder. The visible `Buat grup` option only navigates to that placeholder.
- Legacy implementations remain in `bbm.js`: `groupDialog()`, `openGroup()`, and `sendGroupMsg()`; no active call site was found for `groupDialog()` or `openGroup()`. The keyboard handler still contains a conditional `sendGroupMsg()` path if `activeGroupId` is set.
- `scripts/check-project.mjs` still asserts the group-message keyboard path. This is a maintenance inconsistency with the owner rule that Groups remain placeholder-only. It is recorded for a separately scoped cleanup; no group code, SQL, database, or RLS was changed during this audit.

### Explicit limits of this recheck
- No real browser session was connected; no Android-device test, screenshot comparison, visual parity test, end-to-end auth/chat/upload test, Supabase live-data/RLS test, or deployment test was performed.
- No source code, workflow, config, Supabase schema/data/RLS, login, emoticon behavior, production branch, or deployment was changed during this audit. No paid service or billing was enabled.


## Addendum implementasi fungsi — 18 Desember 2026

Catatan runtime sebelumnya yang menyebut Voice Note sebagai placeholder, Send menu sebagai placeholder, atau inbox hanya untuk Ping sudah diperbarui oleh implementasi setelah catatan tersebut.

- Inbox Realtime kini menangani pesan teks dan Ping masuk; daftar Obrolan diperbarui.
- Status D/R memakai kolom `delivered_at` dan `read_at` yang telah ada. Audit read-only menemukan policy UPDATE `messages_recipient_receipt` untuk penerima. Tidak ada schema/RLS/database SQL yang diubah.
- Menu Send mengirim pesan pribadi melalui fungsi pengiriman yang sama dengan composer.
- Pengaturan notifikasi web (notifikasi, getar, nada, Jangan Ganggu) disimpan lokal per browser. Izin browser diminta hanya setelah tindakan pengguna. Notifikasi bukan Web Push dan tidak dijamin saat browser ditutup.
- Voice Note memakai MediaRecorder setelah pengguna menekan baris Catatan Suara, maksimal 3 menit, dengan preview, Buang, dan Kirim melalui alur lampiran yang telah ada. Tidak ada perubahan schema.
- Service worker cache v41.
- Verifikasi saat ini baru berupa source/syntax assertions; uji browser, dua akun, izin mikrofon, upload audio, dan status D/R tetap BELUM DIVERIFIKASI.
- Fitur Settings yang belum didukung tetap diberi keterangan nonaktif; tidak boleh dipresentasikan sebagai fitur aktif.
- Semua perubahan tetap pada `preview/bbm-original-ui-fixes`. Tidak ada perubahan `main`, merge, database/schema/RLS/auth SQL, login, emotikon, atau fitur grup. GitHub push otomatis memicu Cloudflare Pages preview deployment; preview commit `597d836ce0a30beb31a9ca1d1bd69c63fc1aeaa9` sukses di `https://f4d7e7d8.bbm-nostalgia-preview.pages.dev`. Production deployment dinonaktifkan.

- [x] Pengaturan menyediakan layar daftar kontak terblokir dan aksi Buka blokir memakai tabel/policy `blocks` yang sudah ada. Pembuatan blokir baru belum diaktifkan karena policy pengiriman pesan belum menegakkan daftar blokir; tidak akan ditampilkan seolah perlindungan penuh.
- [x] Laporkan Masalah aktif dari drawer dan Pengaturan melalui tabel `reports` dan policy INSERT yang sudah ada.

- [x] Preferensi Tampilkan Bar Tindakan Dengan Keyboard kini berfungsi: saat editor pesan fokus, footer action bar mengikuti pilihan pengguna. Default nonaktif; preferensi disimpan lokal.
- [x] Cache service worker terbaru: v39.
- [ ] CI GitHub Actions untuk commit runtime terbaru belum membuat workflow run; pemeriksaan penuh scripts/check-project.mjs juga belum dapat dijalankan di container karena akses GitHub tidak tersedia. Source/syntax checks yang tersedia lulus, tetapi bukan pengganti CI.

- [x] Preferensi nada dan status izin browser diperjelas; Ping mempertahankan bunyi beep khusus, sedangkan pilihan nada mengatur notifikasi pesan biasa. Cache service worker v40.

- [x] Baris Pengaturan asli yang belum punya padanan backend/API tetap ditampilkan dengan status ketersediaan yang jelas, termasuk ikon koneksi, hapus riwayat, dan Hukum; tidak dibuat seolah-olah aktif. Cache service worker v41.



## Snapshot re-audit UI — 18 Desember 2026 (historis; diperbarui 22 Desember)

Catatan di bawah merekam kondisi saat audit 18 Desember. Untuk kondisi runtime terbaru, ikuti addendum 22 Desember dan `UI_FIDELITY_AUDIT_2026-12-18.md`.

- [x] Ping saat itu memakai nada sintetis Web Audio. **Superseded:** runtime terbaru memutar `assets/sounds/beep.ogg` yang byte-identik dengan `res/raw/beep.ogg` APK untuk Ping masuk. `message_type='ping'` tetap adaptasi web, bukan protocol `PingMessage` native.
- [x] Profil sendiri: avatar + nama editable dipindah ke ActionBar sesuai `view_actionbar_profile.xml`; header duplikat dan row status ekstra di body dibuang; nama disimpan lewat policy update diri sendiri yang sudah ada.
- [x] Profil kontak: ActionBar memuat avatar/nama/status; body memiliki tab Detail/Pembaruan; tab Pembaruan memakai `status_posts` dan policy `status_read_contacts`; kembali dari profil mengembalikan percakapan sebelumnya.
- [x] Geometri own-profile spinner, mood, dan PIN row dikoreksi ke skala dp/sp sumber APK. Ikon edit dan tab selector direka ulang dengan CSS/glyph generik; tidak menambah aset media APK. Screenshot pixel parity tetap belum diverifikasi.
- [x] Composer tetap hanya EditText + emoticon; Send tidak masuk composer. Attach membuka Activity terpisah. **Klaim lama bahwa urutan Invite More/Attach/Send terbukti dari DEX sudah ditarik**; lihat tabel fidelity terbaru.
- [x] AttachActivity memakai footer generik Kembali + overflow dari layout XML.
- [x] Footer Back+overflow generik kini tampil pada layar profil sendiri, profil kontak, Pengaturan, dan daftar kontak terblokir; ActionBar profile tidak lagi memakai Back tambahan. Overflow untuk layar non-chat sementara dinonaktifkan sampai menu native spesifik dipetakan.
- [ ] Halaman Pengaturan web belum identik dengan struktur `activity_settings.xml` dan Notification Settings asli. Status Musik **di-skip** sesuai instruksi owner.
- [ ] Akun Auth uji baru belum dibuat. Koneksi Supabase yang tersedia tidak menyediakan Auth Admin create-user; jangan insert langsung ke `auth.users` via SQL. Browser context juga belum tersedia.
- [ ] Belum ada screenshot native/browser berdampingan, uji dua akun, uji suara Ping, atau uji upload/mikrofon. Source/syntax parse lulus bukan bukti runtime.
- Service worker cache terbaru: `bbmate-v44`.
- Perubahan hanya pada `preview/bbm-original-ui-fixes`; PR #14 tetap draft/open/unmerged; `main`, database, schema, RLS, Auth SQL, dan deployment tidak disentuh.


### Snapshot historis 18 Desember 2026 — superseded

Bagian ini menyimpan histori perubahan saat itu, bukan status runtime terbaru:
- Footer Back+overflow pernah dipasang pada own profile, contact profile, Settings, dan daftar blokir.
- Klaim lama bahwa seluruh baris Invite More/Attach/Send adalah hasil DEX **sudah ditarik**. Audit UI terbaru hanya mengonfirmasi layout footer generik dan pemetaan DEX tertentu; detail secondary menu masih harus mengikuti bukti di `UI_FIDELITY_AUDIT_2026-12-18.md`.
- Ping pernah memakai Web Audio sintetis; runtime terbaru memakai `assets/sounds/beep.ogg` yang byte-identik dengan resource APK untuk Ping masuk.
- Catatan cache v44/v50/v51 dan CSS/glyph ActionBar adalah snapshot lama. Runtime saat ini memakai cache v73 dan cascade stylesheet final memuat background ActionBar APK serta Quick Chat bitmap yang provenance-nya sudah diverifikasi.
- Pengaturan Musik tetap di-skip sesuai keputusan owner.



## Addendum perbaikan login — 18 Desember 2026

Atas izin eksplisit pemilik, branch preview/bbm-original-ui-fixes memperbaiki alur login yang sebelumnya tidak dapat berjalan:
- Menambahkan adapter penyimpanan sesi Supabase yang mengikuti pilihan Ingat Saya (localStorage atau sessionStorage), termasuk pemindahan token antar-storage saat preferensi berubah.
- Menghubungkan form login ke auth.signInWithPassword() dan menampilkan pesan kesalahan yang mudah dipahami.
- Memulihkan layar pemulihan password melalui auth.updateUser().
- Menambahkan styling form login dan menaikkan cache service worker ke v61.
- Menambahkan static guard agar handler login dan pemulihan password tidak hilang lagi.
- File yang diubah: bbm.js, setup-wizard.css, sw.js, scripts/check-project.mjs, dan dokumen instruksi.
- Tidak mengubah main, Supabase schema/data/RLS, konfigurasi proyek, secret, atau deployment production.
- Uji browser langsung dan autentikasi dengan akun pengguna masih perlu dilakukan; keberhasilan source/CI tidak membuktikan akun dapat masuk.


## Settings identity row correction — 22 December 2026

The preview Settings first row now represents **BlackBerry ID**, matching the decoded native activity_settings.xml row and its onEditBlackberryIDClicked callback. It displays an explicit unavailable-in-web note because the account's BBID value/edit flow is not mapped. The PIN remains in My Profile, not duplicated in Settings. No Supabase email or guessed identifier is presented as BBID. Static guard added; service-worker cache is v74. Browser/device visual verification remains pending. Preview branch only; no Auth, database, RLS, main, or production deployment changes.


### Owner verified badge — 22 December 2026
The owner account `lugas.firdaus01@gmail.com` is linked to the existing profile row whose `is_verified` value is already true. The authenticated role cannot UPDATE that column (verified by `has_column_privilege`), while SELECT is allowed. Preview UI reads the protected database flag and renders a blue verified badge; it does not trust a client-side email comparison. Preview branch only; no database/schema/RLS/Auth or production deployment changes. Cache v75. Browser/device and CI checks remain pending.
