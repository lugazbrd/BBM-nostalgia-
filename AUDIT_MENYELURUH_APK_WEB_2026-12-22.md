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
