# Audit UI BBM Android 1.0.0.72 vs BBM Nostalgia Web
Tanggal: 18 Desember 2026
Branch audit: `preview/bbm-original-ui-fixes`
Referensi utama: arsip APK `BBM_apkasli.zip`, `classes.dex`, binary XML layout, dan resource drawable APK yang sudah diekstrak ke `assets/original-apk/`.

> Audit ini membandingkan struktur resource/DEX dan source web. Ini **bukan** bukti pixel-perfect: screenshot APK dan browser pada viewport/density yang sama belum tersedia.

## Perubahan yang dikerjakan pada pass ini

### Ping
- APK asli membuat `BbmdsModel$Msg.pingMessage(...)` dan mengirim protocol message `PingMessage`; Ping bukan pesan teks biasa.
- Web saat ini memakai row `messages.message_type = 'ping'`, merender ikon APK `ic_item_message_ping.png` dan label PING. Ini adaptasi Ping antar-akun web, **bukan** implementasi protokol BBM DS.
- APK memiliki `beep.ogg`; runtime web saat ini memutar `assets/sounds/beep.ogg` untuk Ping masuk. Alias ini telah diverifikasi byte-identik dengan `assets/original-apk/res/raw/beep.ogg`. `notification_bbm.wav` belum dipetakan ke event native sehingga tidak dipasang.
- Bug yang ditemukan: ketika penerima sedang berada di chat pengirim, handler conversation menahan suara. Penolakan `audio.play()` juga sebelumnya ditelan tanpa log.
- Perbaikan source: Ping masuk memutar file beep asli APK, termasuk ketika percakapan pengirim sedang terbuka. Audio playback tetap bergantung pada izin autoplay/interaksi browser; pengujian nyata Android masih **BELUM DIVERIFIKASI**.

### Profil sendiri
- `view_actionbar_profile.xml`: avatar 55dp, nama editable (`InlineImageEditText`) 16sp, dan ikon edit di ActionBar.
- `activity_own_profile.xml`: segmented control Detail/Pembaruan; `fragment_own_profile_details.xml`: pesan pribadi, spinner ketersediaan, row PIN + Copy PIN, dan Location/Timezone container.
- Ketidaksesuaian runtime yang ditemukan: web sebelumnya menaruh avatar/nama sebagai header tambahan di badan layar, menampilkan row status tambahan yang tidak ada pada fragment native, dan memakai beberapa ukuran CSS yang dibagi dua.
- Perbaikan source: avatar/nama editable dipindah ke ActionBar, row duplikat dibuang, nama disimpan lewat policy update profil sendiri yang sudah ada, ukuran mood/spinner/PIN row diperbaiki ke skala dp/sp native, dan footer Back+overflow ditampilkan seperti include native.
- Location/Timezone tidak direkayasa karena field/data yang diperlukan belum tersedia pada model web.

### Profil kontak
- `view_actionbar_contact_status.xml`: avatar, nama, dan status kontak berada di ActionBar.
- `activity_profile.xml`: tab Detail/Pembaruan. `fragment_profile_details.xml`: pesan pribadi, Status, dan Location/Timezone.
- Ketidaksesuaian runtime yang ditemukan: web sebelumnya mengulang avatar/nama di body, memakai judul generik “Profil”, dan tidak memiliki tab Pembaruan.
- Perbaikan source: ActionBar menampilkan avatar/nama/status; body memakai tab Detail/Pembaruan; tab Pembaruan membaca `status_posts` dengan policy `status_read_contacts` yang sudah ada; footer Back+overflow mengembalikan chat yang sebelumnya dibuka.
- Location/Timezone tetap tidak ditampilkan tanpa data yang sah.

## Peta fidelity dan gap yang masih terbuka

| Area | Bukti APK | Kondisi web setelah audit |
|---|---|---|
| ActionBar utama | Home/title 48dp; contact header 55dp avatar, nama 19sp, status 13sp | Ukuran source sudah dipetakan; screenshot belum dibandingkan |
| Daftar Obrolan | Avatar 55dp persegi, radius 3dp; judul 19sp, subtitle 16sp, tanggal 12sp | CSS source sudah memakai nilai tersebut; visual belum diverifikasi |
| Kontak | Mode Grid/List; Grid 3 kolom, jarak 2dp; list avatar 55dp | Dua mode ada; screenshot belum dibandingkan |
| Drawer utama | Row 55dp, slot ikon 55dp, ikon 35dp, judul 22sp, subtitle 14sp; #101010 / #282828 | CSS dipetakan ke resource; screenshot belum dibandingkan |
| Navigasi bawah | Tujuh slot dari resource layout yang diekstrak | Urutan tujuh slot owner sudah diterapkan; screenshot belum dibandingkan |
| Composer | ChatEditText diikuti tombol emoticon; tidak ada tombol Ping permanen | Input + emoticon; Ping berada di menu percakapan |
| FooterActionBar chat | Layout XML default: Kembali + overflow. Klaim bahwa `ConversationActivity.initMessagingFooterActionBar()` mengganti item menjadi Invite More, Attach, Send + overflow berstatus **TIDAK TERVERIFIKASI / DITARIK** sampai ada disassembly/smali yang dapat diperiksa. | Web: Back + tombol Aksi terpisah + overflow dua item teks. Aksi tambahan web mempertahankan Attach/Send/Ping/Copy Chat; penempatan tombol Aksi adalah keputusan web, bukan klaim parity APK. Attach membuka Activity terpisah. Screenshot/runtime belum diuji. |
| Secondary menu chat | DEX: Invite More → Attach → Send → Ping → Copy Chat → Leave Chat (Leave Chat hanya private chat). | Panel kanan web saat ini menampung Attach/Send/Ping/Copy Chat; dua item teks Undang Lainnya/Akhiri Obrolan tetap di overflow utama sesuai keputusan owner. Ini belum 1:1 dengan enam row secondary menu APK; gesture/animasi dan screenshot belum dibandingkan. |
| Attachment | Private chat: Camera kondisional, Gallery, Voice Note; conference: Voice Note | Private chat punya Camera/Gallery/Voice Note; perlu uji permission dan upload nyata |
| Pengaturan | `activity_settings.xml` memiliki susunan beberapa kelompok Switch/Spinner, BlackBerry ID, blokir, hapus riwayat, Legal, serta layar Notification Settings terpisah | Footer Back+overflow kini ditampilkan, tetapi struktur isi web masih menggabungkan preferensi browser, placeholder, dan row APK; perlu dipisah/ditata ulang mengikuti struktur native. Status Musik sengaja di-skip sesuai instruksi owner. |
| Grup | Fitur native lebih luas | Tetap placeholder sesuai keputusan owner; jangan aktifkan tanpa persetujuan baru |
| Login | Flow login/signup/reset dari referensi UI | Tetap dibekukan; audit ini tidak mengubah autentikasi |
| Emotikon | 73 kode bitmap dan 255 variasi AutoText dari `res/raw/emoticons.json` | Mapping 73 PNG dan 255 alias kini dipakai di composer, bubble pesan, dan preview chat list. Mapping source-level sudah dicek; input/caret dan visual browser belum diuji di perangkat nyata. |

## Kebijakan aset
- Prioritas pemilik 22 Desember 2026: gunakan aset asli dari APK yang sudah tersedia di repo jika sumber, density, hash, dan konteks UI-nya cocok.
- Keberadaan file di `assets/original-apk/` tidak otomatis membuktikan file sudah dipakai di runtime. Setiap alias harus dicocokkan dengan resource sumber dan penggunaan CSS/JS aktual.
- Jangan menggambar ulang atau mengganti aset yang sudah terbukti benar. Jika sumber atau konteks belum terbukti, tandai BELUM DIVERIFIKASI dan jangan menebak.
- Hak redistribusi aset/merek tetap perlu diperiksa sebelum rilis publik; hal ini tidak menghalangi audit dan pemakaian internal pada branch preview sesuai instruksi pemilik.

## Backend dan keamanan
- Query read-only mengonfirmasi `profiles_update_self` memperbolehkan user memperbarui profil sendiri; perubahan nama tidak memerlukan perubahan RLS.
- Query read-only mengonfirmasi `status_read_contacts` memperbolehkan pembacaan status post dari kontak yang diterima.
- Tidak ada schema, data, RLS, Auth SQL, Storage policy, atau Edge Function yang diubah pada audit ini.
- Tidak ada secret/service-role key yang ditambahkan ke frontend.

## Akun uji dan verifikasi
- Akun Auth uji baru **belum dibuat**. Koneksi Supabase yang tersedia tidak menyediakan operasi Auth Admin create-user; menulis langsung ke `auth.users` lewat SQL bukan jalur yang aman/layak. Browser terhubung juga tidak tersedia pada sesi ini.
- Source/syntax checks: `bbm.js`, `scripts/check-project.mjs` (parse), dan `sw.js` lulus parse.
- Static checker lengkap belum dieksekusi di runner; GitHub Actions historis untuk preview mengalami kegagalan sebelum langkah job berjalan, tanpa log yang menjelaskan penyebab.
- Uji dua akun, suara Ping pada Android, profil, attachment/mikrofon, D/R, dan screenshot native-vs-web masih **BELUM DIVERIFIKASI**.

## Batas rilis
- Semua perubahan tetap di `preview/bbm-original-ui-fixes`.
- PR #14 tetap draft/open dan tidak di-merge.
- `main` tidak disentuh. GitHub push ke branch preview memicu auto-deploy Cloudflare Pages (bukan deploy manual). Deployment preview terbaru untuk commit `597d836ce0a30beb31a9ca1d1bd69c63fc1aeaa9` berstatus success: `https://f4d7e7d8.bbm-nostalgia-preview.pages.dev` (alias branch `https://preview-bbm-original-ui-fixe.bbm-nostalgia-preview.pages.dev`). `production_deployments_enabled=false`; tidak ada deployment production.
- Tidak ada layanan berbayar atau biaya baru.
- ZIP final tidak dibuat sampai gap utama dan pengujian selesai.


## Riwayat perubahan yang sudah superseded

Catatan berikut hanya menjelaskan snapshot pekerjaan lama, bukan kondisi runtime saat ini:
- Footer Back/overflow dan ikon Invite More/Attach/Send pernah memakai CSS/glyph pada pass lama; beberapa kontrol masih perlu audit per-resource.
- ActionBar pernah memakai gradient CSS. Pada cascade stylesheet runtime terbaru, background APK `assets/settings/actionbar_background.png` dan ikon Quick Chat APK menimpa fallback tersebut.
- Arahan lama yang menahan aset APK sudah digantikan instruksi pemilik 22 Desember 2026.

## Addendum audit aktual — 22 Desember 2026

Addendum ini mengoreksi catatan historis di atas setelah pemeriksaan ulang runtime HEAD dan instruksi terbaru pemilik.

### Aset dan cascade stylesheet

- Arahan lama yang menahan pemakaian media APK pada pass sebelumnya **sudah digantikan** oleh instruksi pemilik 22 Desember: gunakan aset asli APK bila provenance dan konteksnya terbukti.
- `assets/settings/actionbar_background.png` memiliki Git blob SHA identik dengan `assets/original-apk/res/drawable-xhdpi/actionbar_background.png`. Karena `bbm-shell.css` dimuat setelah `action-bar.css`, background gambar APK pada `bbm-shell.css` menimpa gradient fallback di `action-bar.css`. Jangan audit hanya satu file CSS tanpa memperhitungkan urutan stylesheet.
- `assets/actionbar/ic_top_new_chat.png` memiliki alias APK yang telah diverifikasi identik. `bbm-shell.css` menimpa tombol Quick Chat generik dari `action-bar.css` dengan bitmap tersebut.
- `assets/settings/bbm_logo.png` identik dengan `assets/original-apk/res/drawable-xxhdpi/ic_launcher.png`. Web memakainya pada layar login/reset/loading. Namun APK welcome/setup memiliki ImageView tanpa src statis; pemanggilan Java yang menentukan gambar final belum dibuktikan. Jadi sumber bitmap asli terverifikasi, tetapi kesamaan konteks/posisi logo welcome **BELUM DIVERIFIKASI**.
- Tombol emotikon composer menggunakan `assets/inputbar/emoticon_button.png` dan state selected; kedua alias telah diverifikasi identik dengan APK.
- Bubble Ping memakai `assets/ping/ic_item_message_ping.png`, alias drawable APK yang sudah diverifikasi identik. Suara Ping masuk memakai `assets/sounds/beep.ogg` yang byte-identik dengan `res/raw/beep.ogg` APK; suara pesan biasa masih Web Audio.
- Komentar lama di CSS yang menyebut ikon emotikon/Ping sebagai glyph buatan sendiri sudah dikoreksi. Jangan menganggap catatan "tidak memakai aset APK" di bagian historis sebagai kondisi runtime saat ini.

### Struktur composer

- Pemeriksaan markup runtime HEAD: input pesan berada sebelum tombol emotikon. Urutan ini sesuai struktur `activity_conversation.xml`.
- Tidak ada tombol Send terpisah pada composer; Enter mengirim dan Shift+Enter membuat baris baru. Ini adaptasi web terhadap `IME_ACTION_SEND`.
- Catatan lama yang menyebut tombol emotikon berada di kiri input adalah snapshot historis dan tidak lagi menggambarkan markup runtime HEAD.

### Gap yang terkonfirmasi untuk pass berikutnya

- **Settings:** binary XML `activity_settings.xml` sudah dibaca langsung. Row pertama adalah RelativeLayout berisi TextView utama, ImageButton dengan callback `onEditBlackberryIDClicked`, dan TextView kedua; web saat ini menaruh PIN + Salin PIN di sana. Urutan native berikutnya berisi beberapa Switch, header, dua Spinner, section kontak, delete history, blocked contacts, versi, Legal, dan tombol tambahan. Pemetaan label persis masih membutuhkan resource string/DEX callback; jangan menyamakan email Supabase dengan BBID tanpa bukti.
- **DND:** opsi `Sedang aktif` sebelumnya dapat dipilih ketika DND belum aktif tetapi tidak melakukan apa pun. Opsi status itu sekarang disembunyikan/dinonaktifkan saat DND mati; status aktif tetap terlihat ketika timer DND berjalan. Perubahan ini mencegah pilihan no-op, bukan mengubah durasi DND.
- **ActionBar:** background dan Quick Chat sudah memakai alias bitmap APK pada cascade akhir, tetapi sejumlah kontrol lain masih berupa CSS/glyph. Audit setiap kontrol terhadap drawable/selector native sebelum mengganti atau mengklaim parity.
- **Logo welcome:** file launcher icon berasal dari APK, tetapi image resource yang benar-benar dipasang Java pada setup screen belum teridentifikasi.
- **Centang biru pemilik:** migration `0002_owner_verified_badge.sql` menambahkan `profiles.is_verified`, tetapi runtime `bbm.js` belum membaca field tersebut atau menampilkan badge secara fungsional. Elemen badge drawer saja bukan bukti fungsi.
- **Auto-friend pemilik:** alur akun baru menjadi teman dua arah dengan owner dan Realtime di kedua sisi belum terbukti/diimplementasikan pada runtime. Tidak ada perubahan schema atau data pada pass ini.
- **Screenshot parity:** belum ada pasangan screenshot APK/browser pada ukuran layar, density, font scale, dan state yang sama. Source mapping tidak boleh dilabeli pixel-perfect.

### Bug status kontak

- `startProfileStatusRefresh(userId)` yang dipanggil dari `showChats()` sebelumnya tidak didefinisikan. Helper refresh berkala, cleanup pada pergantian akun/logout, dan guard static checker ditambahkan pada commit `f96dc4fa3e70595f91fff404dbb49ff482a64a9a`, `516d6fb7c47eef3fb851ee56f76c43c34d013eed`, dan `432d9c5fc6a03368ad35d75829ff2898c9cb9514`. Parse JavaScript lulus; browser runtime test belum dilakukan.

### Audit Claude

- Temuan Shunt/native transport dari `BBM_ORI_AUDIT_PROGRESS.md` sudah ditinjau. Ringkasan dan batas relevansinya ada di `CLAUDE_APK_AUDIT_REVIEW.md`.
- Itu bukan implementasi web UI. Shunt TCP plaintext tidak boleh dipasang sebagai backend browser publik. Temuan transport/sertifikat disimpan untuk tahap keamanan setelah audit UI/fungsi, sesuai urutan pemilik.



### Koreksi audit suara — 22 Desember 2026

- Pernyataan pada bagian historis yang menyebut Ping web memakai suara sintetis dan tidak memutar `beep.ogg` **tidak menggambarkan runtime HEAD saat ini**.
- `getPingAudioElement()` memuat `assets/sounds/beep.ogg`; `playIncomingPingSound()` memutarnya untuk Ping masuk. Alias `assets/sounds/beep.ogg` telah diverifikasi byte-identik dengan `assets/original-apk/res/raw/beep.ogg`.
- Pesan biasa masih memakai Web Audio oscillator melalui `playNotificationTone()`.
- `assets/sounds/notification_bbm.wav` juga identik dengan resource APK dan ada di repository, tetapi runtime saat ini tidak mereferensikannya. Pemetaan DEX/event yang membuktikan kapan suara tersebut dipakai native belum ditemukan; jangan memasangnya untuk pesan biasa sebelum mapping itu dibuktikan.


### Perbaikan Settings terbaru — 22 Desember 2026

- Pilihan DND `Sedang aktif` adalah status, bukan durasi. Saat DND tidak aktif, pilihan itu kini tidak dapat dipilih; user harus memilih durasi yang benar-benar menjalankan timer atau Tidak Aktif. Saat timer berjalan, status tetap terlihat.
- `bbm.js` dan `scripts/check-project.mjs` lolos parse V8 setelah perubahan. Browser runtime dan penyimpanan localStorage di perangkat belum diuji.
- Service worker cache dinaikkan ke v73 untuk memuat perubahan terbaru.


## Audit lanjutan halaman Pengaturan — 23 Desember 2026

Pemeriksaan source terbaru pada branch preview, bukan screenshot:

### Yang terkonfirmasi ada di runtime web
- `showSettings()` membangun isi halaman melalui `list.innerHTML`; source tidak mengosongkan halaman.
- Baris BlackBerry ID, Notifikasi, bagian Obrolan, bagian Kontak, Kontak Terblokir, dan bagian Tentang dirender.
- Tata letak Kontak mempunyai pilihan Kotak/Daftar dan menyimpan pilihan melalui localStorage.
- Toggle “Tampilkan Bar Tindakan Dengan Keyboard” tersambung ke `appSettings` dan `saveAppSettings()`.
- “Notifikasi” membuka layar terpisah `showNotificationSettings()`; layar itu memiliki toggle notifikasi/getar, pilihan nada dering, Jangan Ganggu, serta permintaan izin browser.
- Footer Back disiapkan dan `activeProfileBackAction` dikembalikan ke tab sebelumnya.
- Handler “Edit Kontak Terblokir” dan “Laporkan Masalah” terpasang.

### Gap UI/fidelity yang terlihat dari source
- CSS `settings-screen.css` sendiri menyatakan ukuran, warna, style, padding, dan divider masih nilai styling web yang belum diverifikasi terhadap resource APK.
- Baris BlackBerry ID web menampilkan keterangan “Identitas BlackBerry ID tidak tersedia di web”, bukan identitas atau aksi edit native.
- Beberapa pengaturan native sengaja ditampilkan sebagai unavailable/disabled, termasuk Negara/Waktu, Musik, Simpan Riwayat, Privasi Status Teman, Tambah Kontak Saat Ketukan, dan Pertanyaan Keamanan.
- “Hapus Riwayat Obrolan” dan “Hukum” saat ini disabled; jangan menyebutnya fitur aktif.
- Layout Kontak web memakai HTML select; kesamaan visual dan perilaku dengan Spinner native belum dibuktikan.
- Layar Notifikasi web merupakan adaptasi permission browser; belum terbukti sama dengan seluruh opsi native.

### Kesimpulan status
- **SOURCE-LEVEL: TERKONFIRMASI** — fungsi render halaman Settings dan Notification Settings ada; klaim bahwa source saat ini menghasilkan halaman kosong tidak didukung oleh source yang diperiksa.
- **VISUAL PARITY: BELUM DIVERIFIKASI** — tidak tersedia screenshot web dan APK pada viewport/density/font scale yang sama.
- **CACHE: BELUM DIBUKTIKAN** — service worker lama mungkin menjelaskan screenshot lama, tetapi harus diuji dengan versi preview terbaru, cache dibersihkan, dan hasil aktual dicatat.
- Tidak ada perubahan runtime pada tahap audit ini. Jangan menambahkan opsi atau mengganti label/warna/ukuran tanpa bukti resource APK yang sesuai.


## Audit aksi Invite More dan End Chat — 23 Desember 2026

### Source web yang diperiksa
- `bbm.js` pada branch preview, blob SHA `37b62607e46b267278771e79d1abf5a7cdebc4ff`.
- Footer merender tombol `footerInviteMoreAction` dan secondary menu merender `menuInviteMoreSecondaryAction` serta `menuEndChatSecondaryAction` (source sekitar baris 1273–1310).
- Handler footer Invite More pada baris 1438 hanya memanggil `showConversationError('Undang peserta tambahan belum tersedia di versi web ini.')`.
- Handler Invite More pada secondary menu baris 1527–1529 melakukan hal yang sama.
- Handler End Chat pada baris 1531–1534 hanya menutup menu dan menampilkan pemberitahuan bahwa aksi belum aktif; tidak ada mutasi percakapan, pesan, atau pertemanan.

### Bukti native yang tersedia dan batasnya
- Pemetaan DEX/resource di bagian "Addendum DEX disassembly — FooterActionBar" dan "Conversation secondary-menu symbolic mapping" dalam `APK_SOURCE_AUDIT.md` membuktikan adanya Invite More pada action percakapan dan End Chat sebagai bottom action terpisah pada secondary menu. Resource/menu dan urutan item sudah dipetakan.
- Bukti yang tersedia di repository belum menunjukkan body callback native untuk Invite More maupun callback bottom-item End Chat sampai ke efek akhirnya (misalnya pemilihan peserta, pembuatan conference, penghapusan/penutupan chat, atau dampaknya pada riwayat). Nama item dan posisi menu tidak cukup untuk menyimpulkan perilaku tersebut.
- Implementasi Invite More yang mengundang peserta tambahan berpotensi membuat conference/group. Fitur Groups secara eksplisit dibekukan sebagai placeholder; membangun alur conference sekarang akan melanggar batas pekerjaan.
- Implementasi End Chat dengan menghapus row lokal, menghapus pesan, menghapus friendship, atau mengubah status percakapan tanpa bukti native dan tanpa audit izin/data berisiko merusak data. Backend/schema/RLS/data juga berada di luar ruang lingkup pass UI ini.

### Keputusan dan status
- **BELUM SELESAI.** Kedua aksi tetap placeholder. Tidak ada runtime code yang diubah pada audit ini.
- Jangan menebak semantik End Chat dan jangan mengimplementasikan Invite More sebagai fitur group terselubung.
- Untuk menyelesaikan, diperlukan bukti callback native yang utuh (method body dan jalur intent/result untuk Invite More; bottom-item callback untuk End Chat), lalu keputusan pemilik tentang semantik web yang aman dan kompatibel dengan larangan Groups/backend. Setelah itu baru implementasi dapat dirancang tanpa menyentuh backend.
- Status ini bukan bukti bahwa aksi native mustahil dibuat; hanya berarti perilaku native yang diperlukan belum dibuktikan dari artefak yang tersedia pada pemeriksaan ini.
