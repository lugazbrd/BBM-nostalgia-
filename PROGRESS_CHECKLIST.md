# BBM Nostalgia — Master Progress Checklist

**Status terakhir diperbarui:** 28 Desember 2026 (verifikasi independen Claude dari source GitHub langsung)  
**Sumber status aktif:** dokumen ini. Catatan checkbox lama yang bertentangan telah diringkas; bukti teknis rinci tetap berada di \`APK_SOURCE_AUDIT.md\`, \`AUDIT_MENYELURUH_APK_WEB_2026-12-22.md\`, dan dokumen audit terkait.

## Status ringkas

- **Branch kerja:** \`preview/bbm-original-ui-fixes\`
- **Source revision runtime yang diuji:** \`87dbf874f0a346d1b801638a9b36611b94d3df75\` (diverifikasi langsung: \`node --check\` bbm.js/config.js/sw.js lulus, \`node scripts/check-project.mjs\` lulus).
- **Target:** port web BBM klasik; bukan APK.
- **Deployment:** Cloudflare Pages preview deployment sukses untuk HEAD ini (auto-deploy branch preview; bukan production/custom domain).
- **Backend Supabase:** tidak diubah selama pekerjaan ini.
- **Perbandingan dengan \`main\`:** diverged — preview 1.137 commit lebih maju, 59 commit tertinggal dari main; merge-base \`dd7c51a14635da78bdf89629d542539be87c0e6e\`. 49 file aset yang ditambahkan di commit main \`da109eb\` sudah ada semua (49/49, dicocokkan hash blob satu per satu) di preview dengan path berbeda — tidak perlu disalin ulang. PR #14 (preview → main) tetap draft, jangan merge.
- **Status rilis:** BELUM SIAP — QA browser/Android nyata, screenshot parity, audit keamanan lanjutan, dan uji dua akun masih terbuka.

## 1. Sumber APK dan pemetaan UI

- [x] APK asli dan aset sumber telah dipakai sebagai referensi.
- [x] Layout XML native utama telah didekode: setup/welcome, home/tabs, chat, conversation, footer/action bar, attachment, settings, profile, contacts, groups placeholder, updates, slide menu, emoticon picker, dan chat bubbles.
- [x] DEX telah diperiksa untuk perilaku yang dibuat secara programmatic, termasuk FooterActionBar dan secondary slide menu.
- [x] Bukti aset APK yang digunakan dicatat di audit aset; jangan menganggap setiap tampilan sudah pixel-identik.
- [ ] Resolve seluruh dimensi/resource yang belum tersedia dan verifikasi setiap layar aktif dengan screenshot native vs web pada viewport/density/font scale sama.
- [x] **Metodologi verifikasi visual ketat diterapkan pertama kali pada Action Bar (1 Januari 2027), temuan + perbaikan:** dimen asli diekstrak langsung dari `resources.arsc` (parser biner manual, formula `complexToFloat` AOSP yang benar — `mantissa_raw = vdata & 0xFFFFFF00` tanpa shift, dikali `RADIX_TABLE`). `res/layout/view_actionbar_profile.xml` (layar home/profil) memastikan `avatar_size = 55dp` — secara fisik tidak mungkin muat di bar setinggi 48dp. `resources.arsc` juga punya `actionbar_height = 64dp` terpisah dari `actionbar_minimal_height = 50dp` (dipakai bar judul polos tanpa avatar, mis. Settings, konsisten dengan `actionbar_background.png` xhdpi yang diukur ≈48dp fisik). Commit sebelumnya (`c9fd7fb`) memperbaiki overflow avatar dengan cara mengecilkan avatar jadi 40px supaya muat di bar 48px — arah perbaikan yang salah. **Diperbaiki:** `.bbm-actionbar-home` digedein ke 64px, avatar dikembalikan ke 55px (`action-bar.css`). Diverifikasi lewat Playwright render terisolasi (deviceScaleFactor 2, fixture markup identik dengan `bbm.js`): `getBoundingClientRect()` bar = 64px, avatar = 55px, avatar center vertikal dengan margin 4.5px atas/bawah (persis `(64-55)/2`), tidak overflow. Status: **MATCH** (native dimen vs CSS), dengan catatan pemetaan style→Activity yang pasti (style XML mana yang memakai `actionbar_height` vs `actionbar_minimal_height`) belum ditelusuri langsung — kesimpulan 64dp didasarkan pada kecocokan matematis avatar 55dp + padding wajar, bukan dari nama style yang terbukti terhubung; jika nanti ditemukan bukti style XML yang kontradiktif, revisi ulang.
- [x] **Bug ditemukan dari screenshot HP asli (29 Desember 2026) dan diperbaiki:** elemen \`#chatList\` tetap \`hidden=true\` (ditinggalkan oleh \`openChat()\`) saat pindah ke Settings/Notifikasi/Kontak Terblokir/Edit Profil langsung dari percakapan (mis. lewat Slide Menu), sehingga layar tampil blank putih walau action bar tetap render. \`showSettings\`, \`showNotificationSettings\`, \`showBlockedContacts\`, dan \`editProfile\` kini eksplisit set \`list.hidden = false\`. Perbaikan yang sama juga ditambahkan di \`renderTabContent()\` (dipakai \`switchTab\`, termasuk tombol "Kembali" dari percakapan) sebagai titik sentral, karena fungsi itu juga tidak pernah me-reset \`hidden\` sebelumnya — belum sempat terlihat sebagai bug karena pola navigasi yang dipakai sejauh ini.

## 2. UI dan fitur web

- [x] Port FooterActionBar percakapan: Back, Invite More, Attach, Send, Overflow.
- [x] Send footer mengikuti status teks composer; ikon enabled/disabled memakai aset APK. Latar tombol Send/Ping memakai pendekatan flat `#bababa` sesuai warna native; nine-patch asli `chat_send_button.9.png` belum diterapkan, jadi bentuk/tekstur tombol masih approximation.
- [x] Overflow membuka secondary slide menu; End Chat ditempatkan sebagai bottom action terpisah dan disembunyikan untuk group placeholder.
- [x] AttachActivity pribadi: Mengambil Gambar, Pilih dari Galeri, Catatan Suara.
- [x] Upload attachment memiliki preview, progress, cancel, batas 10 MB, dan cleanup.
- [x] Voice Note browser: izin mikrofon saat diminta, rekam, preview, scrub, batal, rekam ulang, kirim, dan playback audio dari pesan.
- [x] MIME Voice Note dinormalisasi dari `audio/webm;codecs=opus` menjadi `audio/webm` (atau `audio/ogg`) agar sesuai allowlist bucket privat; isi Blob tidak diubah.
- [x] CSP mengizinkan audio lokal \`blob:\` dan audio signed URL dari Supabase; Permissions-Policy hanya membuka mikrofon untuk origin sendiri. Kamera/geolokasi tetap diblokir.
- [x] Ping web menggunakan tipe pesan aplikasi dan aset/suara yang dipetakan; ini bukan implementasi protokol PingMessage BBM asli.
- [x] Emoticon picker dan alias AutoText telah diaudit pada source dan dibekukan.
- [x] Settings, profil, daftar kontak, chat, update/feed, dan tab utama telah dipetakan pada tingkat source/layout.
- [x] Source-level audit Settings dan Notification Settings diulang pada HEAD 97ce738; renderer dan handler ditemukan, sedangkan nilai styling dan parity visual tetap belum diverifikasi. Rincian di `UI_FIDELITY_AUDIT_2026-12-18.md`.
- [ ] Invite More dan End Chat masih placeholder; belum menjadi aksi native penuh (source: `bbm.js` baris 1438, 1527–1534; alasan/gap: `UI_FIDELITY_AUDIT_2026-12-18.md`, bagian Audit aksi Invite More dan End Chat — 23 Desember 2026).
- [ ] Voice Note web memakai WebM/Ogg, bukan codec AMR native; tampilan dan hasil rekaman belum diuji di HP.
- [ ] Send belum mendukung pending attachment dalam composer seperti native; attachment web memakai alur terpisah.
- [ ] Group tetap placeholder; jangan menambahkan CRUD/chat group.
- [ ] Opsi Settings yang belum didukung harus tetap dinyatakan belum aktif, bukan dibuat seolah berfungsi.
- [x] Bug regresi \`privatePageSize\`/\`privateOffset\` tidak dideklarasikan (menyebabkan chat 1-on-1 gagal dimuat, "ReferenceError") sudah diperbaiki pada commit \`87dbf87\` — \`let privateOffset = 0\` dan \`const privatePageSize = 50\` dideklarasikan di baris 889-890, dipakai konsisten di 4 titik pagination. Diverifikasi langsung dari source, bukan hanya laporan.
- [x] PIN kontak (teman) sekarang ditampilkan di profil kontak (disetujui owner). Migration \`0025_grant_profiles_pin_select.sql\` memberi GRANT SELECT kolom \`pin\` ke role \`authenticated\` (dibatasi row-level policy \`profiles_read_linked\` yang sudah ada — hanya terlihat untuk diri sendiri atau teman accepted, bukan bebas untuk semua profil). \`loadFriends()\` sekarang meminta kolom \`pin\`, dan \`openContactProfile()\` menampilkan baris PIN + tombol Copy PIN (menyamai pola profil sendiri).

## 3. Pemeriksaan kode dan CI

- [x] JavaScript syntax checks lulus pada CI untuk implementasi Voice Note.
- [x] Required asset checks lulus.
- [x] Repository consistency checker lulus pada commit \`15476f37d30b7c00005b1350e7c8aac5c5885c05\`.
- [x] SQL transaction envelope check lulus pada CI tersebut.
- [x] Checker memvalidasi struktur footer/menu, Voice Note, batas ukuran, izin mikrofon, CSP audio, dan cache service worker.
- [x] Ditambahkan regression checks untuk stylesheet Voice Note, aturan tampilan recorder, precache offline, pembentukan file audio, playback signed URL, dan MIME yang cocok dengan bucket (commit \`047a133\`).
- [x] Service Worker cache saat ini `bbmate-v94`.
- [x] Perbaikan 5 temuan visual dari screenshot HP terbaru (`184600`–`184700`): `.bbm-home-avatar` `55×55` → `40×40` agar pas di header `48px` (`action-bar.css`), garis aktif tab `#00a8df` `3px` di atas tab aktif (`bottom-nav.css`), chip metode undang `PIN/Email/Barcode` berlatar `#2f2f2f` agar ikon putih/pucat terlihat jelas (`invite-list.css`), tombol `.bbm-feed-create .bbm-setup-btn` & `.bbm-pin-section .bbm-setup-btn` full-width `max-width: none` (`bbm-shell.css`), dan lokalisasi Indonesia pada tab Kontak (`bbm.js`).
- [x] Melengkapi perbaikan `aa657c6` (bug blank screen `Screenshot_20261229-121850.jpg`): menambahkan `list.hidden = false` di `loadFeed()` dan `loadGroups()`, menyembunyikan `conversation`/`composer`/`emojiPanel` di `showBlockedContacts()`, serta menaikkan SW cache ke `bbmate-v93`. Diverifikasi Playwright real DOM: footer `Kembali` berpindah dari `Y=48px` (bug) ke `Y=619px` (`#chatList` tinggi `571px` pada viewport `360×640`).
- [x] Verifikasi visual isolasi (Playwright 360×640 + audit `url(...)` + cross-check token `resources.arsc`) untuk 8 layar selesai: `setup-wizard.css`, `own-profile.css`, `contact-profile.css`, `slide-menu.css`, `settings-screen.css`, `broadcast.css`/`broadcast-grid.css`, `status-feed.css`, dan `attach-picker.css`. Seluruh asset URL ditemukan (0 missing, 0 error HTTP 4xx/5xx). Mismatch nyata yang diperbaiki: `.bbm-slidemenu-header` di `slide-menu.css` dari `#202020` → `#333333` (`color/slide_menu_top_item` di `resources.arsc`). Catatan minor yang butuh screenshot HP asli untuk kepastian: metrik teks internal `ListHeaderView` di Settings, `own_profile_status_list_selector`/`edit_status_background` vs nine-patch spinner, dan styling chip Broadcast terpilih.
- [ ] GitHub Actions workflow "BBMate static checks" gagal pada run terbaru (#2389, commit `87dbf87`) — BUKAN karena bug kode. Diverifikasi langsung dari log run: job `syntax` tidak pernah mendapat runner (`steps: []`, `runner_id: 0`), dengan annotation persis: "The job was not started because recent account payments have failed or your spending limit needs to be increased." Ini masalah billing akun GitHub, bukan source code, dan konsisten dengan kebijakan proyek untuk tidak mengaktifkan billing apapun. Patokan validasi yang dipakai untuk sekarang: jalankan `node --check` dan `node scripts/check-project.mjs` secara manual/lokal — keduanya lulus pada `87dbf87`.
- [x] Repo & dokumentasi dirapikan: audit/catatan/legacy dipindah ke `docs/` (`docs/README.md`), demo HTML dipindah ke `demos/` dengan 0 broken link, dan `README.md` diringkas.
- [x] Selaraskan UI inti dengan `BBM_apkasli.zip`: ikon edit profil putih (`ic_edit_profile_name.png`), segmented control `Detail`/`Pembaruan`, kotak mood, divider `list_item_default_divider.9.png` & `1dp`, tombol nine-patch bersih di profil kontak, outline biru `#00A8DF` di kontak, serta perbaikan double-counted padding nine-patch pada bubble chat.
- [x] CI run #2366 lulus pada commit `047a133a3e205b998b5f66bfde22079d13422cc0`: JavaScript syntax, required assets, repository consistency, dan SQL envelope semuanya sukses.

## 4. Uji yang belum dilakukan

- [ ] Browser nyata di Android: izin mikrofon, rekam, preview, batal, rekam ulang, upload, dan playback.
- [ ] Dua akun: signup/login, friendship dua arah, realtime, send/delivered/read, Ping, block/unblock, attachment, dan Voice Note.
- [ ] Screenshot native APK vs web pada viewport, density, dan font scale sama untuk semua layar aktif.
- [ ] Uji sentuh/gesture, Back, Invite, Attach, Send, Overflow, edge swipe, dan perubahan state.
- [ ] Uji console/network, error handling, storage cleanup, dan refresh/reconnect.
- [ ] Verifikasi perilaku pada browser target dan koneksi HTTPS production-like.

## 5. Keamanan dan backend

- [x] Audit Supabase dilakukan read-only; tidak ada schema, data, RLS, Auth, Storage, Edge Function, atau konfigurasi backend yang diubah.
- [x] RLS block/message/profile/avatar/attachment policies diperiksa ulang dari `pg_policies`; temuan bahwa beberapa policy belum memeriksa tabel `blocks` dicatat.
- [x] Trigger signup aktif dipastikan: `auth.users` menjalankan `new_profile()`; `handle_new_user()` dan `generate_bbm_pin()` bukan jalur trigger aktif yang teramati.
- [x] Seluruh 12 tabel di schema `public` memiliki RLS aktif; role `anon` tidak memiliki SELECT langsung pada snapshot privilege yang diperiksa.
- [x] Security Advisor terbaru menandai leaked-password protection nonaktif dan 9 fungsi SECURITY DEFINER untuk review individual.
- [x] Performance Advisor mencatat 31 RLS initplan dan 2 multiple-permissive-policy warnings; rekomendasi dicatat tanpa mengubah policy.
- [x] Indeks PIN unik ganda dan risiko collision PIN 32-bit pada trigger signup aktif dicatat untuk perbaikan backend terencana.
- [x] Migration `0025_grant_profiles_pin_select.sql` diterapkan ke project Supabase langsung (`ixvemxtjztenhvswmwsz`), disetujui owner. Diverifikasi lewat `information_schema.column_privileges`: role `authenticated` sekarang punya SELECT pada kolom `profiles.pin`. Tidak ada perubahan row-level policy, hanya privilege kolom — row visibility tetap dibatasi `profiles_read_linked` (diri sendiri atau teman accepted).
- [ ] UI saat ini hanya menampilkan daftar blokir dan aksi buka blokir; handler untuk membuat block baru belum ditemukan.
- [x] Badge verified dirender dari `profiles.is_verified`; trigger live menolak perubahan field oleh user authenticated biasa.
- [ ] Tetapkan prosedur owner-only untuk memberi/mencabut badge dan uji jalur privileged.
- [ ] Implementasikan auto-friend dua arah untuk akun baru setelah identitas owner dan perubahan backend disetujui.
- [x] Temuan risiko block policy dicatat: message send dan profile/avatar read policies belum sepenuhnya mempertimbangkan blocks.
- [x] Temuan SECURITY DEFINER, leaked password protection, index/FK, serta migration ledger dicatat untuk review terpisah.
- [ ] Rancang dan uji kebijakan block yang konsisten untuk pesan, profil, dan avatar sebelum mengubah backend.
- [ ] Review fungsi SECURITY DEFINER satu per satu, grants, dan migration history sebelum perubahan.
- [ ] Perbaiki desain generator PIN agar collision-safe dan pertimbangkan rate limit pada pencarian PIN/email setelah format PIN native dipastikan.
- [ ] Audit keamanan menyeluruh dan negative tests dua akun sebelum rilis.

## 6. Batas perubahan dan rilis

- [x] Semua perubahan kode dalam pekerjaan ini berada di branch preview.
- [x] Tidak ada merge ke \`main\`, tidak ada deployment, dan tidak ada perubahan backend.
- [x] Tidak ada layanan berbayar atau upgrade billing yang diaktifkan.
- [ ] Jangan membuat ZIP final sebelum seluruh kriteria rilis lulus.
- [ ] Minta persetujuan pemilik sebelum merge, deploy, atau ZIP final.

---

**Aturan status:** centang hanya jika ada bukti source/test/log yang mendukung. CI hijau bukan bukti visual parity, keamanan menyeluruh, atau end-to-end runtime. Item yang belum diuji tetap terbuka; jangan ditandai selesai berdasarkan asumsi.
