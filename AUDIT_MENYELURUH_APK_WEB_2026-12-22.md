# Audit Menyeluruh BBM Nostalgia Web vs BBM Android Original

Tanggal audit: 22 Desember 2026  
Branch: `preview/bbm-original-ui-fixes`  
HEAD yang diperiksa: `1036aa76db6dfde30a5d0d094aac2f2876cd8158`  
Repository: `lugazbrd/BBM-nostalgia-`

## Status dan batas audit

Audit ini membaca source web, stylesheet, daftar resource APK yang diimpor, dokumen audit APK yang sudah ada, skema/policy Supabase live, fungsi database, storage policies, migration ledger, dan status CI. Tidak ada perubahan pada database, Auth, RLS, Storage, Edge Functions, branch main, atau deployment produksi.

**Belum bisa menyatakan pixel-perfect.** File layout APK yang disimpan di repo adalah Android binary XML (AXML), bukan XML teks biasa. Audit terdahulu mendekode beberapa layout dengan alat Android; screenshot APK dan browser pada perangkat, viewport, dan density yang sama belum tersedia. Karena itu ukuran/warna/layout yang hanya diturunkan dari source CSS belum dianggap bukti visual final.

## Ringkasan temuan

| Area | Status | Temuan utama |
|---|---|---|
| APK assets | Sebagian terverifikasi | Resource APK tersedia dalam repo; keberadaan/import tidak membuktikan semua aset dipakai runtime. |
| Chats / conversation | Sebagian sesuai | Composer input + emoticon sesuai struktur native; Ping, footer, dan secondary menu web belum 1:1. |
| Contacts | Perlu perbaikan | Ada ketidakcocokan query halaman Kontak Terblokir dengan hak akses kolom PIN di database. |
| Own/contact profile | Source-level mapped | Struktur ActionBar/tab sudah dipetakan; screenshot dan perilaku browser belum diverifikasi. |
| Settings | Belum parity penuh | Row BlackBerry ID sudah dikoreksi; sejumlah pengaturan native masih berupa placeholder/penjelasan keterbatasan web. |
| Login/setup | Adaptasi web | Login email/password browser bukan reproduksi penuh setup/first-launch native. Logo login masih placeholder. |
| Groups | Placeholder disengaja | UI grup tetap placeholder sesuai keputusan pemilik proyek; jangan diaktifkan tanpa persetujuan baru. |
| Emoticons | Source-level checked | 73 bitmap dan 255 AutoText alias diperiksa static checker; interaksi/caret dan tampilan perangkat belum diuji. |
| Ping audio | Asset match checked | `beep.ogg` cocok byte-identik dengan aset APK; pemutaran nyata Android/browser masih belum diverifikasi. |
| Supabase security | Ada temuan | RLS aktif, tetapi mekanisme block tidak diterapkan pada seluruh jalur pesan/profil/storage. |
| CI | Gagal | GitHub Actions run #2265 selesai dengan conclusion `failure`; detail step/log tidak tersedia dari endpoint pembacaan. |

## Temuan yang perlu ditindaklanjuti

### 1. Block belum menjadi batas keamanan server

Policy `messages_send_to_contact` hanya memastikan ada friendship berstatus `accepted`. Policy tersebut tidak memeriksa tabel `blocks`. Policy baca profil dan akses avatar juga menggunakan status friendship, bukan memeriksa tabel `blocks`.

Akibatnya, pencatatan block saja tidak membuktikan bahwa pengguna yang diblokir tidak dapat mengirim pesan baru atau mengakses profil/avatar melalui API langsung. Pemeriksaan UI saja tidak cukup untuk keamanan.

**Prioritas: tinggi.** Perlu rancangan policy yang konsisten untuk pesan baru, pembacaan data, profil, dan avatar. Tidak diterapkan pada audit ini karena memerlukan perubahan RLS/backend dan harus ditinjau serta disetujui secara terpisah.

### 2. Halaman Kontak Terblokir meminta kolom PIN yang tidak boleh dibaca

Source `showBlockedContacts()` meminta `profiles.select('id,display_name,pin')`. Pemeriksaan hak kolom live menunjukkan role `authenticated` tidak memiliki SELECT untuk `profiles.pin`. Error query ditangani dengan tidak mengisi map profil, sehingga daftar dapat jatuh ke teks fallback dan gagal menampilkan identitas kontak.

**Prioritas: tinggi untuk fungsi UI.** Perbaikan yang aman adalah tidak meminta PIN milik orang lain dan menampilkan nama/label blokir saja. Jangan membuka grant SELECT PIN untuk mengatasi masalah ini.

### 3. Supabase Security Advisor

Pemeriksaan Supabase melaporkan:
- Leaked Password Protection belum aktif.
- 9 fungsi `SECURITY DEFINER` dapat dieksekusi role authenticated: `add_group_member`, `can_view_group_member`, `edit_message`, `find_profile_by_email`, `find_profile_by_pin`, `get_my_bbm_pin`, `mark_message_delivered`, `mark_message_read`, dan `retract_message`.

Review source fungsi yang dibaca menunjukkan sebagian besar memiliki pemeriksaan kepemilikan/keanggotaan dan `search_path` kosong; `mark_message_delivered` memakai `search_path=public` tetapi referensi tabel/fungsi di body dikualifikasi. Warning advisor tetap perlu ditangani secara sadar: jangan menghapus SECURITY DEFINER secara membabi buta karena beberapa fungsi memang perlu membaca/memperbarui data di luar hak langsung pemanggil.

Tidak ditemukan fungsi SECURITY DEFINER pada schema public yang dapat dieksekusi role anon dalam pemeriksaan privilege yang dilakukan.

### 4. Kebijakan profil dan kolom sensitif

RLS aktif pada tabel aplikasi di schema public. Hak kolom live membatasi SELECT untuk `profiles.pin`, `profiles.email`, dan `profiles.username`; `is_verified` dapat dibaca tetapi tidak dapat diubah oleh authenticated. Trigger `protect_profile_verification` juga menolak perubahan status verifikasi dari sesi pengguna biasa.

Ini adalah kontrol yang perlu dipertahankan. Jangan memberi akses SELECT PIN/email atau UPDATE is_verified secara umum.

### 5. Storage

Bucket `chat-attachments` dan `profile-avatars` sama-sama private. Batas ukuran live masing-masing 10 MiB dan 3 MiB. Policy upload mengikat folder pertama ke auth.uid(); policy avatar membatasi baca ke pemilik atau relasi; policy lampiran memeriksa peserta pesan.

Catatan: policy avatar masih menggunakan status friendship dan belum memperhitungkan tabel `blocks`, konsisten dengan temuan block di atas.

### 6. Migration drift dan tabel legacy

Repo memuat 24 file migration bernomor `0001` sampai `0024`. Migration ledger live yang terbaca berisi catatan bernama/timestamp berbeda dan hanya beberapa entri. Ini belum membuktikan skema live salah, karena sebagian perubahan mungkin pernah dilakukan lewat jalur lain, tetapi menunjukkan bahwa file migration lokal tidak boleh langsung diterapkan ke project live tanpa rekonsiliasi schema dan ledger.

Database juga memiliki tabel legacy `public.groups` selain `public.chat_groups`. Foreign key group_members/group_messages sudah diarahkan ke `chat_groups` oleh migration 0022. UI Groups tetap placeholder sesuai keputusan pemilik.

### 7. Advisor performa

Supabase melaporkan 14 foreign key tanpa index penutup dan 2 index yang belum terpakai. Ini bukan bukti kerusakan data. Index tidak boleh ditambah/dihapus sebelum melihat pola query dan beban aktual.

### 8. Audit UI vs APK

- **Conversation composer:** struktur input pesan dan tombol emoticon web cocok dengan struktur dasar `activity_conversation.xml`; tidak ada tombol Send permanen pada composer native. Perilaku Enter/Shift+Enter dan upload perlu uji runtime.
- **Ping:** APK menggunakan protocol Ping BBM DS; web menyimpan `message_type='ping'`. Ini adaptasi antar-akun web, bukan implementasi protokol BBM DS.
- **Footer/secondary menu:** native memiliki footer Back + overflow pada layout generik; enam tindakan secondary menu yang teridentifikasi dari DEX belum direplikasi sebagai satu menu identik. Web memisahkan tombol Aksi dan overflow. Ini gap fidelity yang diketahui.
- **Attachment:** native membuka Activity/list terpisah. Web memiliki halaman pemilih attachment; preview sebelum upload dan pembatalan upload harus diuji secara nyata.
- **Settings:** row pertama sekarang merepresentasikan BlackBerry ID, bukan PIN. Namun beberapa switch/opsi native masih tampil sebagai unavailable/placeholder; struktur seluruh settings dan Notification Settings belum setara penuh.
- **Profiles:** ActionBar dan tab Detail/Pembaruan sudah dipetakan dari layout APK. Location/Timezone tidak direkayasa karena data/model web tidak tersedia.
- **Contacts:** source web mendukung grid/list; detail ukuran dan visual final tetap perlu dibandingkan pada density/viewport yang sama.
- **Login/setup:** email/password Supabase adalah adaptasi web, bukan parity native. Logo pada layar login masih placeholder.
- **Groups:** sengaja tidak dibangun; statusnya bukan bug yang boleh diperbaiki tanpa instruksi baru.
- **Emoticons:** mapping bitmap/alias sudah dicek secara source-level; jangan mengubah picker yang dibekukan tanpa instruksi.

## CI dan verifikasi

Commit HEAD `1036aa76db6dfde30a5d0d094aac2f2876cd8158` memiliki workflow `BBMate static checks` run #2265, conclusion `failure`. Job `syntax` juga berstatus failure. Pembacaan step mengembalikan daftar kosong dan endpoint log mengembalikan 404, sehingga penyebab spesifik belum dapat dipastikan. **Tidak boleh mengklaim CI lulus.**

Belum dilakukan uji browser/perangkat Android yang membuktikan:
- login/signup/reset end-to-end;
- pengiriman pesan, status delivered/read, Ping, dan suara;
- preview/cancel/upload attachment;
- block/unblock dan akses setelah block;
- realtime pada dua akun/perangkat;
- layout pixel comparison pada viewport/density yang sama.

## Urutan perbaikan yang direkomendasikan

1. Perbaiki query Kontak Terblokir agar tidak meminta kolom PIN yang dilindungi.
2. Tinjau dan rancang ulang enforcement block di RLS untuk pesan, profil, dan storage; lakukan hanya setelah persetujuan perubahan backend.
3. Temukan penyebab CI failure dan pastikan static checks lulus.
4. Audit penuh Settings, Contacts, Invites, Updates, Conversation, Attachment, dan setup dengan layout/resource APK masing-masing.
5. Lakukan screenshot comparison perangkat/viewport yang sama; tandai perbedaan yang memang adaptasi web.
6. Audit function-level dan data-flow test pada dua akun, termasuk RLS negative tests.
7. Rekonsiliasi migration ledger dengan file migration sebelum ada perubahan schema.
8. Baru lakukan audit final, test lintas perangkat, dan paket ZIP siap upload.

## Perbaikan frontend yang dilakukan setelah temuan

- Query Kontak Terblokir sekarang hanya meminta `id,display_name`; kolom `profiles.pin` yang memang dilindungi tidak lagi diminta.
- Baris kontak terblokir menampilkan label `Kontak diblokir`, bukan PIN milik pengguna lain.
- Service worker dinaikkan ke cache `bbmate-v76`; static cache guard diselaraskan.
- Commit frontend: `596c835bde5c354918ada98475a21059813a22e2`, `af77c0a0bb72b29cbd7b760b912054826c39b130`, `7ca0b7516b281f685a4ed29c9db1270e1acd93a4`.

## Catatan perubahan

Audit Supabase/produksi bersifat read-only. Tidak ada migration, policy, data, auth setting, bucket, Edge Function, atau deployment yang diubah. Perbaikan yang dilakukan hanya di frontend pada branch preview. Dokumen ini mencatat temuan yang terbukti dan gap yang belum terverifikasi; bukan sertifikasi keamanan atau klaim parity penuh.


## Addendum re-audit berdasarkan koreksi sampling pemilik — 22 Desember 2026

Referensi yang diminta pemilik: commit `86575a5e52f5e40e23b00a476ea20e42161b15c7`. Saat addendum ini dibuat, HEAD branch preview sudah lebih baru: `daee7f9effdf3a02b03d8ed903be3ba025aac11a`. Pengecekan dilakukan pada source branch preview terkini, dan commit yang disebut pemilik juga diperiksa.

### Koreksi warna ActionBar

- `action-bar.css` memang memiliki fallback gradient `#0074BC → #0D8DC6`. Angka ini **bukan** warna pixel exact APK, sehingga komentar lama "exact sampled APK colors" menyesatkan.
- `index.html` memuat `action-bar.css` sebelum `bbm-shell.css`; aturan `.bbm-actionbar` pada `bbm-shell.css` mengganti background dengan `assets/settings/actionbar_background.png`.
- Git blob `assets/settings/actionbar_background.png` identik dengan `assets/original-apk/res/drawable-xhdpi/actionbar_background.png` (SHA Git blob sama: `53491c1fc397d002cf7970e2f4f1a9f331186360`).
- Jadi pada cascade stylesheet saat ini, ActionBar memakai bitmap asli APK, bukan gradient fallback. Klaim yang tepat adalah **aset background cocok byte-identik**; bukan gradient CSS cocok warna.
- Komentar CSS fallback telah diperbaiki agar tidak lagi menyebut warna gradient sebagai hasil sampling exact.

### Koreksi font

- `bbm-shell.css` menetapkan font global `Roboto, "Droid Sans", sans-serif`, dan mengecualikan layar setup yang memang dipertahankan.
- `contact-profile.css` dan `settings-screen.css` juga menetapkan stack yang sama.
- Deklarasi Arial pada `.bbm-verified-badge` hanya untuk glyph badge kecil, bukan font isi layar. Klaim yang akurat: font isi mayoritas layar memakai stack Android sans-serif; bukan berarti setiap elemen tanpa pengecualian memakai satu font.

### Koreksi PIN

- Regex `^[0-9a-f]{8}$` (case-insensitive) memvalidasi PIN milik pengguna sendiri dalam own-profile flow; tombol copy menyalin PIN tersebut.
- `showSettings()` saat ini menampilkan row BlackBerry ID dengan keterangan bahwa identitas BlackBerry ID tidak tersedia di web. PIN **tidak** ditampilkan pada Settings.
- Pemeriksaan source `bbm.js` tidak menemukan render PIN pada contact-profile flow. Karena itu klaim bahwa PIN kontak tampil di profil kontak dan Settings tidak didukung source branch ini.
- Kecocokan format delapan digit hex adalah kesesuaian format; tidak membuktikan semua perilaku identitas/PIN native telah direplikasi.

### Koreksi Ping

- Menu memakai `assets/original-apk/res/drawable-xhdpi/ic_overflow_ping.png`; aset ini memang berasal dari APK.
- Incoming Ping memanggil `playIncomingPingSound()`, yang memutar `assets/sounds/beep.ogg`. File web dan `assets/original-apk/res/raw/beep.ogg` memiliki SHA Git blob identik: `14199476a89093b575f6ef388febe417b5cd003b`.
- Fungsi `sendPing()` hanya mengirim row `message_type: 'ping'`, menggambar pesan, dan memperbarui pesan terbaru; tidak ada pemutaran outgoing Ping sound pada fungsi tersebut. Jadi klaim bahwa incoming dan outgoing Ping memakai bunyi berbeda **belum terbukti dan tidak didukung oleh jalur kirim yang diperiksa**.
- Ping web tetap merupakan tipe pesan internal aplikasi web, bukan implementasi protokol BBM DS asli.

### Koreksi Emoticon dan Attach

- Source berisi 73 definisi emoticon dan 255 alias AutoText; static checker memvalidasi jumlah, format code, keberadaan bitmap, konflik alias, token canonical, dan jalur render composer/pesan.
- Bitmap web `assets/emoticons/emoticon_0xNN.png` memiliki blob yang sama dengan resource APK terkait; renderer menghasilkan elemen gambar dari code emoticon. Ini mendukung status **diimplementasikan dan terhubung pada source-level**, bukan sekadar aset diimpor.
- Picker memakai empat baris dan alur horizontal sesuai decode `view_emoticon_picker.xml`; uji sentuh/runtime di perangkat tetap belum dilakukan. Status DIBEKUKAN berarti jangan diubah tanpa instruksi, bukan berarti fitur belum dibuat.
- Attach memiliki stylesheet dan tampilan aktivitas/pemilih tersendiri; ini sesuai pemisahan Activity native pada level struktur. Interaksi perangkat, permission, preview, batal, dan hasil upload tetap perlu uji runtime.

### Penilaian yang diperbarui

Warna ActionBar, sumber font utama, provenance aset Ping, dan data/renderer emoticon lebih kuat buktinya daripada yang tersirat pada audit sebelumnya. Namun parity penuh belum boleh diklaim: PIN kontak/Settings tidak seperti klaim ringkasan, outgoing Ping sound belum ada pada jalur kirim yang diperiksa, Settings masih mengadaptasi BlackBerry ID sebagai unavailable, dan screenshot/runtime QA belum tersedia.

Addendum ini bersifat source-level/read-only untuk data APK dan Supabase. Perubahan kode dalam addendum ini hanya memperbaiki komentar fallback di `action-bar.css`; tidak ada perubahan backend, data, RLS, Auth, atau deployment.

## Addendum re-audit source dan CI — 22 Desember 2026 (malam)

### Font inheritance app shell
- Source cascade menemukan `.bbm-screen` pada `phone-frame.css` menetapkan Arial. Aturan `body { font-family: Roboto }` di `bbm-shell.css` tidak mengalahkan selector class tersebut, sehingga komponen aplikasi yang tidak punya font override masih mewarisi Arial.
- Perbaikan pada `bbm-shell.css` menetapkan `font-family: Roboto, "Droid Sans", sans-serif` langsung pada `.app-screen.bbm-screen`. Login/setup tetap menggunakan Arial melalui override `.bbm-setup-screen`, sesuai keputusan freeze.
- Static checker sekarang mengunci aturan font app shell.

### Badge verifikasi kontak saat refresh
- Sebelumnya refresh berkala hanya menganggap data kontak berubah jika presence atau status_text berubah. Jika hanya `is_verified` berubah, objek teman tidak diperbarui dan badge dapat tertinggal.
- `startProfileStatusRefresh()` kini membandingkan `is_verified` secara terpisah dan memicu render ulang bila status verifikasi berubah.
- Static checker memiliki guard khusus untuk perilaku ini.

### Klarifikasi dua pemanggilan refresh
- Dua call site `startProfileStatusRefresh(user.id)` di `showChats()` berada pada cabang saling eksklusif: cabang tanpa teman melakukan `return`; call site kedua hanya dicapai setelah pemuatan profil/pesan berhasil. Tidak ada pemanggilan ganda dalam satu eksekusi `showChats()`.

### Status panel sekunder
- Source CSS/JS branch preview saat ini sudah mengimplementasikan panel geser kanan 80%, pergeseran konten, transisi 200ms, tombol buka/tutup, dan gesture tepi kanan.
- Catatan historis yang menyebut panel masih berupa popup sudah superseded. Namun shadow native 10dp belum diterapkan sebagai hasil visual terverifikasi, threshold gesture web belum dibuktikan sama dengan default native, dan screenshot/browser parity masih terbuka.

### CI dan commit
- Perbaikan kode terakhir mencakup commit `09041a9` (font app shell), `5bc879c` (refresh badge), `60bc1b1` (static guard), `9508791` (cache v78), dan `c5e99a9` (exact cache guard v78).
- Service Worker sekarang `bbmate-v78`.
- GitHub Actions run #2284, attempt 2, pada commit kode `c5e99a9f405500a0d1625f02759304dcb3df00aa` **success**: JavaScript syntax, required app assets, repository consistency, dan SQL transaction envelope seluruhnya lulus.
- Run #2283 sebelumnya gagal karena static checker masih mengharuskan cache v76 setelah cache dinaikkan; guard kemudian diselaraskan ke v78 dan run #2284 lulus.
- CI sukses tidak membuktikan screenshot parity, uji browser/perangkat, uji dua akun, atau keamanan backend.

### Batas yang tetap berlaku
Tidak ada perubahan `main`, database/Supabase, Auth, RLS, Storage, Edge Functions, atau deployment. Audit visual/runtime dan temuan block enforcement tetap terbuka.

### Addendum precache dan static asset scan — 22 Desember 2026
- Scan 20 stylesheet awal (41 referensi CSS lokal) menemukan seluruh aset CSS benar-benar ada di Git tree; static checker kini memvalidasi seluruh referensi url(...) lokal dan menolak path keluar root proyek.
- Pemeriksaan silang index.html dengan SHELL_ASSETS menemukan contact-profile.css belum diprecache. File tersebut sudah ditambahkan ke Service Worker; cache sekarang bbmate-v79.
- Static checker kini memastikan semua 21 stylesheet dan 2 script lokal yang dipanggil index.html tersedia dalam daftar precache.
- CI run #2290 attempt 2 (commit d6a0d08) dan run #2293 attempt 2 (commit 4149bb8) sukses seluruh langkah utama. Run #2293 menguji guard precache baru serta cache v79.
- Ini memperkuat pemeriksaan aset/offline shell; belum membuktikan offline runtime penuh atau tampilan visual.

### Addendum pemeriksaan literal aset JavaScript — 22 Desember 2026
- Scan 22 string path assets/ unik pada bbm.js: 20 path adalah file statis yang ada di Git tree; dua prefix yang tersisa membentuk path dinamis untuk bitmap emoticon dan daftar attachment.
- Static checker kini memeriksa semua literal aset statis bbm.js dan mengecualikan hanya prefix dinamis yang telah diidentifikasi.
- GitHub Actions run #2297 pada commit f5942bf67e76be8df8adb295f734443ad15e5d70 sukses seluruh langkah, termasuk repository consistency dengan guard baru.

### Addendum live blocks table, grants, dan RLS — 22 Desember 2026

Pemeriksaan dilakukan read-only langsung terhadap katalog dan policy database live.

**Tabel live**
- `public.blocks` ada dengan kolom `blocker_id uuid NOT NULL`, `blocked_id uuid NOT NULL`, dan `created_at timestamptz`; primary key komposit `(blocker_id, blocked_id)`, kedua ID memiliki foreign key ke `profiles.id`.
- RLS aktif. Tiga policy live ada: SELECT milik sendiri, INSERT atas nama blocker sendiri, DELETE oleh blocker sendiri.
- Namun `information_schema.role_table_grants` tidak menunjukkan privilege SELECT/INSERT/DELETE untuk role `authenticated`; `has_table_privilege` juga mengembalikan false untuk ketiganya. RLS policy tidak memberikan table privilege. Karena itu operasi daftar/buka blokir dari browser tidak dapat dianggap berhasil dan berpotensi gagal dengan permission denied.

**Migration drift**
- Tabel `blocks` tidak ditemukan dalam `supabase/BBMate_ALL_IN_ONE.sql` maupun 24 file migration lokal yang dikonsolidasikan oleh checker. Tabel live ini belum dapat direproduksi pada fresh install dari SQL repository.
- Ini harus direkonsiliasi dengan riwayat perubahan live sebelum menulis migration; jangan membuat migration tebakan.

**Konsistensi block enforcement**
- Policy live `messages_send_to_contact` hanya memeriksa friendship berstatus accepted; tidak memeriksa `public.blocks`.
- `profiles_read_linked` dan `profile_avatars_read_linked` memeriksa `friendships.status <> 'blocked'`, tetapi tidak memeriksa tabel `blocks`.
- Frontend halaman Kontak Terblokir membaca dan menghapus baris dari `public.blocks`; source saat ini tidak menyediakan pembuatan block baru melalui UI. Tabel dan policy yang ada tetap tidak membuktikan bahwa block mencegah akses pesan/profil/avatar melalui API langsung.

**Tindak lanjut wajib**
1. Rekonsiliasi schema, grant, RLS, dan migration ledger live dengan repository.
2. Tetapkan satu model block yang konsisten; jangan mengandalkan dua sumber status yang berbeda tanpa sinkronisasi.
3. Setelah izin eksplisit perubahan backend: grant minimum yang dibutuhkan, kebijakan block dua arah untuk pengiriman pesan, profil, dan avatar, lalu negative test dua akun.
4. Uji daftar/buka blokir dari browser setelah hak akses diperbaiki.

Tidak ada perubahan database, grants, policies, migration, data, Auth, Storage, Edge Functions, atau deployment pada pemeriksaan ini.

**Catatan desain RLS penting sebelum perbaikan block**
- Policy SELECT pada `public.blocks` hanya menampilkan row dengan `blocker_id = auth.uid()`. Karena itu, menambahkan `NOT EXISTS (SELECT ... FROM blocks ...)` langsung ke policy pesan/profil tidak otomatis mendeteksi block yang dibuat oleh pihak lawan; RLS pada subquery dapat menyembunyikan row tersebut.
- Perbaikan harus menegakkan block dua arah tanpa membocorkan daftar block pihak lain. Jangan menambah grant SELECT luas atau membuat fungsi `SECURITY DEFINER` tanpa desain otorisasi yang eksplisit, `search_path` aman, schema yang tepat, dan pengujian negatif.
- Policy INSERT saat ini hanya memeriksa `blocker_id = auth.uid()`; jika grant kelak ditambahkan, validasi self-block (`blocked_id <> blocker_id`) juga perlu dipertimbangkan.

### Cakupan RLS seluruh base table public
- Query katalog read-only menemukan 0 base table pada schema public tanpa RLS.
- Query kedua menemukan 0 base table RLS-enabled yang tidak memiliki policy.
- Ini adalah pemeriksaan cakupan policy, bukan pembuktian bahwa setiap policy benar; temuan block di atas tetap berlaku. Views, functions, dan seluruh jalur privilege memerlukan audit terpisah.

### Inventaris fungsi privileged dan views live
- Katalog read-only menemukan 12 fungsi SECURITY DEFINER pada schema public: 9 dapat dieksekusi role authenticated, 0 dapat dieksekusi anon, dan 3 trigger/internal yang tidak dapat dieksekusi kedua role tersebut.
- Sebelas fungsi memakai `search_path` kosong. `mark_message_delivered` memakai `search_path=public`, tetapi referensi tabelnya memakai schema `public` secara eksplisit; tetap menjadi hardening item, bukan bukti eksploit.
- Tidak ditemukan public view pada schema public.
- Body `edit_message`, `find_profile_by_email`, `find_profile_by_pin`, `get_my_bbm_pin`, `mark_message_delivered`, dan `retract_message` diperiksa: autentikasi/otorisasi pembatasan kepemilikan terlihat pada definisi yang diperiksa. Audit fungsi lainnya dan grant/revoke tetap terbuka.

### Audit trigger pembuatan profil
- Katalog trigger live menunjukkan hanya satu trigger aktif pada `auth.users`: `auth_user_profile` menjalankan `new_profile()`. Trigger `protect_profile_verification` aktif pada `public.profiles`.
- Fungsi SECURITY DEFINER `handle_new_user()` masih ada, tetapi tidak dipasang sebagai trigger aktif. Karena itu tidak ada bukti dua trigger signup memasukkan profil bersamaan.
- `new_profile()` menghasilkan PIN 8 karakter dari UUID akun dan melakukan upsert profil. Jalur legacy `handle_new_user()` serta privilege/RPC `generate_bbm_pin()` masih perlu ditinjau sebelum penghapusan atau perubahan.

- Audit lanjutan menunjukkan `generate_bbm_pin()` bukan SECURITY DEFINER, memakai `search_path` kosong, dan tidak dapat dieksekusi oleh anon/authenticated. `handle_new_user()` juga tidak dapat dieksekusi oleh kedua role tersebut dan tidak terpasang sebagai trigger aktif. Tidak ditemukan jalur RPC publik untuk helper legacy ini.

### Supabase Advisors terbaru (read-only)
- Security checks selesai: Leaked Password Protection masih disabled (warning); 9 fungsi SECURITY DEFINER dapat dieksekusi authenticated (tidak ada anon EXECUTE).
- Performance: 31 temuan `auth_rls_initplan`, 2 tabel dengan multiple permissive SELECT policies (`group_members`, `profiles`), 14 foreign key tanpa covering index, dan 2 index yang belum digunakan.
- Health checks selesai tanpa temuan yang dikembalikan.
- Tidak ada optimasi otomatis dilakukan. Index/policy harus dinilai terhadap beban nyata; temuan unused index bukan alasan cukup untuk menghapus index.

### Rekonsiliasi awal migration ledger
- Live ledger memiliki 7 entri: `friend_lookup_by_email_or_pin`, `profile_avatars`, `profile_status_text_permissions`, `0021_delivered_and_realtime`, `group_chat_foreign_keys`, `group_picture_storage_access`, dan `message_type_ping`. Nama-nama tersebut cocok dengan local migration 0017, 0018, 0020, 0021, 0022, 0023, dan 0024.
- Local `0019_security_hardening.sql` tidak muncul sebagai entri ledger. Namun efek pentingnya tampak pada live (helper PIN/trigger tidak dapat dieksekusi browser roles; sebagian besar exposed SECURITY DEFINER RPC memakai search_path kosong). Ini dapat berarti migration pernah diterapkan manual atau dimasukkan ke baseline; ledger saja tidak cukup untuk memastikan sejarahnya.
- Migration 0001–0016 juga tidak tercatat sebagai entri terpisah pada live ledger yang diperiksa. Tidak ada migration baru yang dijalankan. Rekonsiliasi harus membandingkan baseline schema, fungsi, policy, trigger, grant, dan bukti penerapan sebelum mengubah ledger atau membuat migration baru.

### Koreksi DEX: FooterActionBar dan secondary slide menu
Audit sebelumnya yang hanya membaca `view_footer_actionbar.xml` tidak cukup untuk melihat action yang ditambahkan programmatically. APK asli dari arsip Library kini berhasil diperiksa sampai `classes.dex`, dan temuan berikut menggantikan asumsi lama:

- `ConversationActivity.initMessagingFooterActionBar()` memanggil `removeAllActions()`, lalu menambahkan action index 0 `invite_more` / `Undang Lainnya`, index 1 `attach` / `Lampirkan`, index 2 `selector_send_action` / `Kirim`; kemudian mengaktifkan overflow dan memasang listener.
- `FooterActionBar.removeAllActions()` hanya menghapus action dinamis dari map action; Back dan Overflow bawaan tetap ada. `onClick()` membedakan Back, Overflow, dan action index.
- Jadi footer native percakapan adalah **Back + Invite More + Attach + Send + Overflow**, bukan hanya Back + Overflow. Tombol web “Aksi” dan popup overflow terpisah sebelumnya tidak sesuai native.
- `updateActionBarSendButtonEnabledState()` mengaktifkan action index 2 berdasarkan `isSendEnabled()`; native Send aktif bila teks composer tidak kosong atau ada file attachment yang masih menunggu dikirim.
- Resource footer: tinggi `actionbar_height=64dp`, `weightSum=1000`, Back weight 208, Overflow weight 200, divider 15dp; action dinamis berbagi sisa lebar. TextAppearance BottomActionBar 10sp dengan padding vertikal 5dp.
- Resource visual yang dipakai: `actions_bar`, `back`, `actionbar_back_divider`, `ic_tab_actionoverflow_centered`, `invite_more`, `attach`, `selector_send_action`, `actionbar_highlight`, dan `actionbar_back_highlight`. File PNG yang digunakan pada web cocok dengan file APK sumber.
- Web kini menampilkan Back, divider, tiga quick action, dan overflow; overflow membuka secondary slide menu langsung. Tombol “Aksi” non-native dan popup menu duplikat dihapus.
- Secondary slide menu native memiliki lima action utama private chat (Invite More, Attach, Send, Ping, Copy Chat), row Leave Chat untuk group, dan action **End Chat terpisah di bagian bawah**. Web kini memisahkan End Chat sebagai bottom action, menampilkannya untuk private chat, dan menyembunyikannya untuk group. Group Leave Chat tetap di luar scope karena group masih placeholder.
- Label menu disesuaikan dengan resource Indonesia: Lampirkan, Kirim, Salin Obrolan, Akhiri Obrolan.
- Web belum meniru state pending attachment untuk Send; attachment web saat ini memakai alur upload tersendiri. Invite More dan End Chat masih placeholder yang memberi pemberitahuan, bukan fungsi native penuh.
- Native shadow 10dp dan threshold gesture masih belum terverifikasi sama; screenshot parity dan runtime HP tetap terbuka.

**Perubahan web dan verifikasi**
- Commit kode `f2c0989231a7383cad6e6ae4e1ec3df9cdd83d92` memuat port FooterActionBar, secondary menu bottom action, checker baru, dan cache `bbmate-v81`.
- GitHub Actions run #2325 sukses pada commit tersebut: JavaScript syntax, required app assets, repository consistency, dan SQL envelope.

### Pemeriksaan ulang RLS dan block — 23 Desember 2026 (read-only)

Kebijakan live dibaca ulang langsung dari `pg_policies`; tidak ada perubahan database.

- `messages_read_participant` hanya membatasi sender/recipient, belum memeriksa tabel `blocks`.
- `messages_send_to_contact` mewajibkan friendship accepted, tetapi tidak memeriksa tabel `blocks`.
- `profiles_read_linked` memeriksa relasi friendship dan status friendship bukan `blocked`, tetapi tidak memeriksa tabel `blocks` yang terpisah.
- `profile_avatars_read_linked` memiliki pola serupa: memeriksa friendship, tidak memeriksa tabel `blocks`.
- `chat_files_read_participants` memberi akses pada sender dan recipient berdasarkan row message; tidak ada predicate block.
- Tabel `blocks` sendiri memiliki policy authenticated untuk insert milik blocker, delete milik blocker, dan select milik blocker.
- Pemeriksaan penuh string `blocks` pada `bbm.js` hanya menemukan daftar blokir dan aksi buka blokir. Tidak ditemukan handler frontend untuk membuat block baru. Jadi daftar/unblock tersedia di UI, tetapi alur block baru belum terbukti tersedia.

**Dampak:** jika record block dibuat melalui API/alat lain, policy pesan/profil/avatar/attachment saat ini tidak secara konsisten menegakkan block. UI saja tidak cukup sebagai batas keamanan. Ini adalah temuan backend prioritas tinggi, tetapi tidak diperbaiki karena perubahan RLS/schema/backend belum diizinkan.

**Rekomendasi untuk tahap backend setelah izin:** tentukan semantik satu arah vs dua arah block; terapkan aturan yang konsisten ke message SELECT/INSERT, profile SELECT, avatar SELECT, dan attachment SELECT; lalu jalankan negative tests dua akun untuk kedua arah. Jangan menyalin predicate secara membabi buta karena perlu menghindari recursion RLS; evaluasi helper function yang aman, grants, dan search_path terlebih dahulu.

### Audit trigger pembuatan profil — 23 Desember 2026 (read-only)

Pemeriksaan `pg_trigger` pada live project menunjukkan satu trigger `auth.users` yang aktif: `auth_user_profile` menjalankan `public.new_profile()` setelah INSERT. Tidak ditemukan trigger aktif yang menjalankan `handle_new_user()`.

- `new_profile()` membuat row `profiles` memakai `new.id`, `new.email`, PIN dari delapan karakter awal UUID tanpa tanda hubung (uppercase), dan display name dari bagian email sebelum `@` (fallback `BBM User`). Konflik ID hanya memperbarui email.
- `handle_new_user()` adalah fungsi SECURITY DEFINER yang masih ada tetapi tidak terpasang sebagai trigger. Ia menggunakan `raw_user_meta_data.username` dan `generate_bbm_pin()`; jangan menganggapnya sebagai alur signup aktif.
- `generate_bbm_pin()` menggunakan `random()` untuk membuat PIN numerik 8 digit dan memeriksa duplikasi, tetapi tidak dipanggil oleh trigger aktif yang teramati.
- Fungsi-fungsi tersebut tidak diubah. Perbedaan implementasi legacy vs trigger aktif dicatat agar perubahan signup/PIN berikutnya tidak salah mengedit fungsi yang tidak dipakai.

### Audit ulang fungsi SECURITY DEFINER dan lookup PIN — 23 Desember 2026 (read-only)

- Live Supabase Security Issues mengembalikan 1 warning leaked-password protection disabled dan 9 warning fungsi SECURITY DEFINER yang dapat dieksekusi oleh `authenticated`. Tidak ada perubahan Auth/database.
- Kesembilan fungsi itu: `add_group_member`, `can_view_group_member`, `edit_message`, `find_profile_by_email`, `find_profile_by_pin`, `get_my_bbm_pin`, `mark_message_delivered`, `mark_message_read`, `retract_message`. Semua tidak dapat dieksekusi oleh `anon` pada pemeriksaan privilege saat ini.
- Body fungsi diperiksa ulang. Mayoritas membatasi operasi dengan `auth.uid()`, ownership, recipient, membership, atau waktu; `mark_message_delivered` masih memakai `search_path=public` meski referensi tabel/fungsi yang diperiksa qualified. Tetap perlu review grant dan negative test sebelum mengubahnya.
- `find_profile_by_pin` dan `find_profile_by_email` mengembalikan ID profil untuk pencarian kontak oleh user terautentikasi. Tidak ada rate limit di body SQL yang diperiksa; pembatasan di lapisan lain belum diverifikasi. PIN aktif dibuat dari delapan karakter awal UUID, sedangkan fungsi generator PIN numerik adalah fungsi lama yang tidak dipakai trigger aktif. Ini perlu threat-modeling/rate-limit review, bukan perubahan spontan.
- Trigger signup aktif tetap hanya `auth_user_profile` → `new_profile()`; `handle_new_user()` tidak terpasang pada trigger.
- Saran Security Advisor: evaluasi leaked password protection dan 9 fungsi SECURITY DEFINER secara individual. Jangan mengubah semuanya menjadi SECURITY INVOKER atau mencabut grant secara massal; beberapa fungsi memang bergantung pada akses terprivilege dan harus diuji berdasarkan kontraknya.

### Cakupan RLS dan privilege tabel public — 23 Desember 2026 (read-only)

Pemeriksaan katalog live pada seluruh tabel/partitioned table di schema `public` menunjukkan 12 tabel: `blocks`, `chat_groups`, `feed_posts`, `friendships`, `group_members`, `group_messages`, `groups`, `message_reactions`, `messages`, `profiles`, `reports`, dan `status_posts`. Semuanya memiliki RLS aktif; tidak ada yang memberi SELECT langsung kepada role `anon` pada snapshot privilege yang diperiksa. Hak SELECT `authenticated` berbeda per tabel dan tidak boleh disimpulkan hanya dari RLS aktif. RLS tidak dipaksa (`FORCE ROW LEVEL SECURITY` false) pada tabel-tabel tersebut; ini tidak otomatis salah, tetapi owner/bypass roles tetap berada di luar pembatasan RLS normal. Tidak ada perubahan privilege atau policy dilakukan.

### Indeks PIN profil — 23 Desember 2026 (read-only)

Pemeriksaan constraint/index `public.profiles` menemukan constraint unik `profiles_pin_key` yang sudah membuat unique index `profiles_pin_key`, serta satu unique partial index tambahan `profiles_pin_unique` pada kolom `pin` dengan kondisi `pin IS NOT NULL`. Karena constraint unik sudah melindungi nilai PIN dan nilai aktif tidak NULL, partial index kedua tampak redundant untuk lookup equality PIN. Tidak dihapus karena perubahan index/backend belum diizinkan; pastikan tidak ada ketergantungan operasional sebelum optimasi. Trigger aktif `new_profile()` mengambil delapan karakter awal UUID sebagai PIN dan tidak memiliki retry khusus jika terjadi collision; unique constraint akan menolak insert profile dan berpotensi menggagalkan signup pada collision. Karena ruang PIN hanya 32-bit, risikonya meningkat seiring jumlah akun (birthday effect); jumlah akun saat ini dan dampak aktual belum dihitung. Perlu desain generator collision-safe yang tetap sesuai format PIN native sebelum perubahan backend.

### Supabase performance advisor — 23 Desember 2026 (read-only)

Security/Performance Issues endpoint mengembalikan:
- 31 temuan `auth_rls_initplan`: beberapa policy memanggil `auth.uid()`/fungsi auth langsung sehingga dapat dievaluasi per row; advisor menyarankan pola scalar subquery `(select auth.uid())` pada policy yang sesuai.
- 2 temuan multiple permissive SELECT policies: `group_members` dan `profiles`.
- Temuan foreign key tanpa supporting index dan unused index yang telah dicatat pada audit sebelumnya masih perlu ditimbang berdasarkan query workload.
- Ini adalah saran performa, bukan bukti kebocoran data. Tidak ada policy/index yang diubah; perlu regression test dan izin backend sebelum optimasi.

### Badge verified dan friendship otomatis — 23 Desember 2026

- Web merender badge dari `profiles.is_verified` pada daftar/profil; realtime profile update juga membawa field tersebut.
- Live DB memiliki trigger `protect_profile_verification` pada UPDATE `profiles`; bila `auth.uid()` bukan NULL dan nilai `is_verified` berubah, trigger menolak perubahan. Ini melindungi dari perubahan oleh user authenticated biasa, tetapi tidak membuktikan proses admin/owner dashboard tertentu; jalur privileged tetap perlu kontrol akses terpisah.
- Signup trigger `new_profile()` tidak membuat friendship. Source web membuat friendship lewat alur permintaan kontak/accept secara eksplisit; tidak ditemukan auto-friend dua arah saat akun baru dibuat.
- Jadi tampilan badge sudah ada dan proteksi perubahan user biasa teramati, tetapi penetapan badge oleh owner dan fitur auto-friend dua arah belum dinyatakan selesai. Implementasi auto-friend memerlukan desain identitas akun owner dan perubahan backend/trigger, sehingga ditahan sampai audit serta izin backend.
