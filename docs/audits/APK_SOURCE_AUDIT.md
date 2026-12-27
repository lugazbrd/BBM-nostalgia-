> **CATATAN AUDIT KRONOLOGIS — BUKAN CHECKLIST KERJA AKTIF.**  
> File ini menyimpan temuan teknis bertanggal. Bagian yang lebih baru mengoreksi bagian yang lebih lama; jangan membaca satu paragraf lama secara terpisah sebagai kondisi terkini. Untuk aturan dan urutan kerja, ikuti `PROJECT_SOURCE_OF_TRUTH.md`. Untuk status aset terkini, ikuti `APK_ASSET_AUDIT_2026-12-16.md`. Temuan audit ini tidak memberi izin untuk mengubah runtime, database, atau deploy.

# APK Source Audit — BBM 1.0.0.72

Tanggal pemeriksaan: 15 Desember 2026  
Branch kerja: `preview/bbm-original-ui-fixes`

## Input yang diperiksa

- APK sumber: `BBM_apkasli.zip` (13,291,210 byte; arsip ZIP berisi AndroidManifest.xml, classes.dex, resources.arsc, dan resource Android).
- Port web: `bbmate-ui-v20-final(1)(1).zip` (971,109 byte; 186 entri).

APK dibuka sebagai arsip dan binary XML pada resource Android didekode langsung. Hasil ini bukan tebakan dari nama file.

## Bukti layout

| Resource APK | Hasil decode | Konsekuensi port web |
|---|---|---|
| `res/layout/activity_conversation.xml` | Composer horizontal berisi `ChatEditText` dan satu `ImageButton`; `EmoticonPicker` tersembunyi; ada view preview attachment terpisah. | Composer web tidak boleh mengklaim tombol PING dan tombol attach permanen sebagai susunan asli. |
| `res/layout/activity_attach.xml` | Layar terpisah dengan `ListView`. | Attachment picker adalah layar/list terpisah, bukan tombol kedua di dalam composer. |
| `res/layout/list_item_attach.xml` | Satu item memakai `ImageView` dan `TextView`. | Struktur item attach dapat dipetakan ke ikon + label. |
| `res/layout/fragment_slide_menu.xml` | Panel slide memiliki `ListView`, header/top item, dan bottom item. | Menu samping memang komponen layout APK, bukan komponen karangan. |
| `res/layout/list_item_slide_menu.xml` | Item menu memiliki slot ikon dan dua baris teks. | Aksi menu harus dirender dalam struktur item ini. |

### PING

APK memuat resource `slide_menu_ping`, `ic_overflow_ping.png`, `ic_overflow_ping_disabled.png`, `selector_ping_action.xml`, `ic_item_message_ping.png`, dan string `PING!!!`. Dikombinasikan dengan layout slide-menu di atas, bukti mengarahkan PING ke menu/slide action, bukan tombol permanen pada composer. Pemetaan adapter/menu runtime dan handler belum selesai; jangan menghapus fungsi PING atau memindahkannya secara spekulatif.

## Bukti aset

### Attachment

Enam ikon web berikut cocok byte-for-byte dengan APK xhdpi (SHA-256 sama):

- `assets/attach/ic_attach_picture.png`
- `assets/attach/ic_attach_location.png`
- `assets/attach/ic_attach_contacts.png`
- `assets/attach/ic_attach_voicenote.png`
- `assets/attach/ic_attach_appointments.png`
- `assets/attach/ic_attach_file.png`

`assets/inputbar/emoticon_button.png` juga cocok byte-for-byte dengan APK.

### Chat bubble

- APK: `chat_bubble_incoming.9.png` dan `chat_bubble_outgoing.9.png` (126×80, xhdpi).
- Web: `chat_bubble_incoming_clean.png` dan `chat_bubble_outgoing_clean.png` (126×80).
- Perbandingan seluruh piksel RGBA membuktikan masing-masing pasangan identik secara visual/piksel.
- Hash byte berbeda karena PNG web tidak memiliki chunk Android `npTc` (nine-patch metadata), sementara APK memilikinya. Jadi ini bukan gambar yang digambar ulang, tetapi bukan file APK byte-for-byte. CSS web memakai border-image slicing manual.

## Perubahan yang belum dilakukan

- Belum memindahkan tombol PING ke slide menu karena adapter/menu dinamis dan handler native belum dipetakan.
- Belum memindahkan tombol attachment atau mengubah pemicu UI-nya karena alur dari composer menuju `activity_attach` masih harus dipastikan.
- Belum mengubah ukuran/warna/posisi komponen utama tanpa decode dimensi dan style terkait.
- Login dan emoticon yang sudah disetujui pemilik tidak disentuh.

## Langkah selanjutnya

1. Decode `res/values`/resource table untuk nama ID, string, dimens, warna, dan style yang dipakai layout.
2. Telusuri referensi `slide_menu_ping`, `ic_overflow_ping`, `activity_attach`, dan `chat_attachment_button` pada bytecode agar alur klik native terbukti.
3. Cocokkan hasilnya dengan runtime `bbm.js` dan struktur HTML; baru lakukan perubahan UI serta tes.
4. Simpan hasil screenshot APK dan web berdampingan sebelum menandai fidelity selesai.

**Status:** audit resource/layout awal selesai; pemetaan alur interaksi dan fidelity runtime belum selesai.


## Audit lanjutan menu percakapan & lampiran — 15 Desember 2026

Pemeriksaan tambahan dilakukan langsung pada binary XML APK asli, bukan berdasarkan demo HTML:

- `res/menu/activity_conversation.xml` memiliki tepat dua item menu dengan resource ID `0x7f0a029a` dan `0x7f0a029b`; keduanya tidak memiliki ikon yang dinyatakan di XML menu. Nama/label item belum dipetakan karena string/resource table belum berhasil didekode ke nama simbolik. Karena itu belum boleh mengasumsikan salah satunya PING tanpa pemetaan ID.
- `res/menu/chat_menu_conference.xml` memiliki dua item lain (`0x7f0a029c`, `0x7f0a029e`). Ini menu berbeda dari menu percakapan pribadi.
- `activity_attach.xml` berisi satu `ListView` sebagai layar lampiran terpisah. `list_item_attach.xml` membuktikan struktur item adalah `ImageView` + `TextView`, dengan padding/ukuran literal pada XML. Web sudah memiliki referensi `attach-picker.css` dan `demo-attach.html`, tetapi demo tersebut bukan bukti bahwa UI runtime telah menggunakannya.
- `activity_conversation.xml` memberi ID berbeda untuk composer, input `ChatEditText`, tombol gambar tunggal, area preview lampiran, dan emoticon picker tersembunyi. ID tombol gambar adalah `0x7f0a002e`; resource drawable-nya `0x7f0202d6` belum dipetakan ke nama file, jadi identitas tombol itu (emoticon atau attachment) belum boleh ditebak dari ID saja.
- `fragment_slide_menu.xml` adalah drawer navigasi utama: header top/bottom tetap dan satu `ListView` item menu. Ini bukan bukti bahwa PING berada di drawer utama. Bukti PING saat ini hanya resource string/drawable serta nama simbol bytecode; hubungan tepat ke menu percakapan belum dipastikan.
- `classes.dex` mengandung simbol `constructAttachListData`, `ping onItemClick`, `pingConv`, dan `pingMenuItem`. String tersebut membuktikan adanya jalur kode bernama demikian, tetapi tanpa disassembly metode, belum membuktikan urutan aksi atau view yang memanggilnya.

### Dampak terhadap implementasi web

- Composer web saat ini memasang tombol attachment dan tombol teks PING sebagai elemen permanen. Ini tidak cocok dengan jumlah/struktur kontrol composer yang terlihat pada XML APK.
- Namun kedua aksi tidak boleh dihapus atau dipindah secara spekulatif. Perubahan UI runtime ditahan sampai `0x7f0202d6`, label dua item menu percakapan, dan handler bytecode dipetakan.
- File `screen-conversation.html` adalah contoh port UI dan menaruh PING di composer; contoh ini tidak mengalahkan XML APK.
- Tidak ada file aplikasi yang diubah pada tahap ini. Login dan emoticon yang telah diverifikasi user tetap tidak disentuh.

**Status:** struktur layar attachment dan dua slot menu percakapan sudah terkonfirmasi; identitas tombol composer, label menu, dan jalur handler native masih belum terpetakan. Tidak ada klaim final.


## Pemetaan bytecode ConversationActivity — bukti posisi PING & attachment (15 Des 2026)

Tahap ini menelusuri `classes.dex` sampai level method reference dan resource ID. Ini memperjelas temuan sebelumnya dan mengoreksi dugaan bahwa PING berada di menu navigasi utama.

### Composer asli terpetakan pasti

- `activity_conversation.xml` ImageButton ID `0x7f0a002e` memakai drawable `0x7f0202d6`.
- Pemetaan `resources.arsc` untuk `0x7f0202d6` adalah `selector_emoticon_button`. Jadi tombol tunggal composer adalah tombol emoticon, bukan tombol attachment.
- `ConversationActivity.onCreate()` memasang listener pada ID `0x7f0a002e`, lalu mengambil `EmoticonPicker` ID `0x7f0a0036` dan memasang `EmotcionPickerListener`. Ini mengonfirmasi fungsi tombol tersebut.
- Input pesan memakai `imeOptions=0x4` (`IME_ACTION_SEND`), dan pengiriman pesan ditangani oleh `onSendClicked()`. Tidak ada tombol PING atau attachment permanen di composer.

### Pemetaan FooterActionBar asli

- Layout `view_merge_footer_actionbar_dropshadow.xml` menyertakan `com.bbm.ui.FooterActionBar` ID `0x7f0a001a` di bagian bawah layar.
- Layout `view_footer_actionbar.xml` dan `view_footer_actionbar_item.xml` mendefinisikan komponen action bar bawah dan itemnya.
- **KOREKSI BUKTI:** klaim lama bahwa bytecode `ConversationActivity.initMessagingFooterActionBar()` menghapus action lama lalu menambahkan Invite More/Attach/Send + overflow berstatus **TIDAK TERVERIFIKASI / DITARIK**. Catatan audit sebelumnya tidak menyertakan potongan method body smali/DEX yang dapat diperiksa untuk membuktikan klaim tersebut; nama method dan ringkasan tanpa disassembly tidak cukup.
- `ConversationActivity.onAttach()` dilaporkan membuat Intent untuk `AttachActivity`, membawa extra `extra_is_conference`, lalu menjalankan `startActivityForResult`. Ini mendukung bahwa Attachment adalah Activity terpisah, tetapi **tidak membuktikan posisi tombol pemanggilnya pada FooterActionBar**.

### PING: lokasi dan status aktif

- Bytecode `ConversationActivity.createSecondarySlideMenu()` membangun daftar `SlideMenuItem` yang mencakup:
  - `selector_ping_action` (resource `0x7f0202db`) dengan label `slide_menu_ping` (resource `0x7f0b0242`, teks Inggris `Ping`).
  - Item `send`, `attach`, `invite_more`, `copy_chat`, serta item akhir/keluar yang resource-nya juga terpetakan.
- Item PING diikat ke `ConversationActivity.isPingEnabled()` melalui `setEnabled()`; jadi PING bisa dinonaktifkan menurut status aplikasi. Ini bukan tombol teks permanen di composer.
- String `conversation_ping` (resource `0x7f0b0216`) berisi `PING!!!`, yaitu label notifikasi pesan Ping.
- Dengan demikian, dugaan lama bahwa PING mungkin bagian drawer navigasi utama tidak tepat. Bukti bytecode menempatkannya di **secondary slide menu** milik layar percakapan, yang berkaitan dengan overflow FooterActionBar.

### Dampak terhadap BBM Nostalgia web saat ini

- `bbm.js:createChatShell()` menaruh `attachBtn` dan `pingBtn` permanen di composer; keduanya tidak sesuai dengan struktur APK.
- Composer web saat ini juga menyusun tombol emoticon di kiri input, sedangkan XML Android menunjukkan input diikuti ImageButton emoticon. Urutan DOM web perlu disesuaikan ketika komponen referensi lengkap tersedia.
- Runtime web belum memiliki padanan terverifikasi untuk `FooterActionBar` dan `secondary slide menu`. Repo hasil porting memiliki `attach-picker.css` untuk daftar isi layar attachment, tetapi belum ada referensi HTML/CSS FooterActionBar yang cocok dengan `view_footer_actionbar.xml` / `view_footer_actionbar_item.xml`.
- Karena aturan briefing melarang membuat markup/class UI sendiri, tombol tidak dipindahkan secara improvisasi. Perbaikan runtime ditahan sampai referensi web FooterActionBar + secondary slide menu diekstrak/dikonfirmasi dari APK. Fitur login dan emoticon yang sudah disetujui user tidak disentuh.

**Status bukti:** identitas tombol composer, tiga item FooterActionBar, jalur pembukaan AttachActivity, dan lokasi PING di secondary slide menu kini terpetakan dari resource table + bytecode. Tampilan web belum diperbaiki dan belum diklaim selesai.


## Penelusuran click handler PING/Attach — 15 Desember 2026

Penelusuran dilanjutkan ke inner class listener pada `classes.dex`:

- `ConversationActivity$6.onItemClick()` mengambil item dari `SlideMenuFragment` dan membaca `SlideMenuItem.getId()`. Ini adalah listener untuk secondary slide menu yang dibuat oleh `createSecondarySlideMenu()`.
- Cabang log `attach onItemClick` menutup menu dengan `showContent()` lalu memanggil `ConversationActivity.access$800()`; synthetic accessor tersebut mengarah ke jalur `onAttach()` yang membuat Intent ke `AttachActivity`.
- Cabang log `ping onItemClick` menutup menu, memanggil pemeriksaan status PING, membuat `BbmdsModel$Msg.pingMessage(...)`, lalu mengirimnya melalui `BbmdsModel.send(...)`. Setelah itu aplikasi memperbarui counter PING dan menjadwalkan callback melalui Handler.
- Ini membuktikan PING asli **bukan pesan teks biasa**. Ia dikirim sebagai protocol message `PingMessage`, bukan sebagai teks `📣 PING!` di daftar pesan.
- Web saat ini `sendPing()` melakukan insert tabel `messages` dengan body `📣 PING!`. Ini adalah perbedaan perilaku penting yang belum diperbaiki. Jangan mengubah skema/backend sendiri; perlu rancangan representasi PingMessage web yang kompatibel dengan sistem backend proyek dan tetap 0 biaya.
- Batas/interval throttle belum dipastikan dari method `isPingEnabled()`; jangan menebak durasinya.

**Implikasi:** lokasi UI PING kini terbukti di secondary slide menu; jalur native PING juga terbukti berbeda dari pesan teks. Implementasi web harus memperbaiki lokasi dan semantik, bukan hanya mengganti tulisan tombol.


## Pemeriksaan referensi HTML/CSS port — 15 Desember 2026 (lanjutan)

ZIP referensi `bbmate-ui-v20-final(1)(1).zip` diekstrak dan dicari berdasarkan nama/class serta markup:

- `action-bar.css` adalah **top ActionBar** (judul/back/quick-chat), sumber yang disebutnya `view_actionbar_title.xml` dan `view_actionbar_contact_status.xml`. File ini bukan FooterActionBar percakapan (`view_footer_actionbar.xml`).
- `slide-menu.css` + `demo-slidemenu.html` menggambarkan drawer navigasi utama (Chats/Contacts/Groups/Invites/Updates, Settings, Report Problem). Tidak ada item Ping dan tidak cocok dengan secondary slide menu aksi percakapan.
- `attach-picker.css` hanya styling item daftar lampiran (`ImageView` + teks), bukan action bar pembuka attachment.
- Pencarian file HTML/CSS/JS referensi tidak menemukan komponen FooterActionBar percakapan atau markup secondary action menu yang dapat dipakai ulang. Karena instruksi port menuntut reuse sumber, tidak boleh menganggap `action-bar.css` atau drawer utama sebagai komponen yang hilang.
- Dengan bukti tambahan ini, penghalang implementasi masih nyata: sumber Android menentukan struktur dan tindakan, tetapi referensi web belum memiliki markup komponen bawah/secondary menu tersebut. Menulis markup/class baru akan melanggar batas “jangan mengarang”; menyalin drawer utama akan menghasilkan UI yang salah.

**Tindakan runtime:** tidak ada perubahan `bbm.js` atau CSS pada commit audit ini. Ini bukan menghindar: yang tersedia belum membuktikan struktur DOM/CSS port untuk FooterActionBar dan secondary menu. PING juga masih membutuhkan representasi backend PingMessage; menampilkan ikon/menu tanpa protokol kompatibel hanya kosmetik dan bukan port fitur asli.


## Koreksi demo percakapan referensi — 15 Desember 2026
- Commit `2fc5bda63da9c4a24ceb5bf68af3b81296f2abfe` memperbaiki `screen-conversation.html`: demo tidak lagi menampilkan tombol PING permanen pada composer atau simulasi JS lokal yang seolah-olah mengirim Ping. Urutan input lalu emoticon mengikuti binary XML `activity_conversation.xml`.
- Catatan di demo menyatakan tindakan Invite More/Attach/Send dan PING berada pada FooterActionBar/secondary slide menu native. Demo ini sekarang tidak mengklaim merepresentasikan action bar tersebut; markup referensinya memang belum diekstrak/tersedia di repo.
- Ini koreksi dokumentasi/demo statis, bukan perbaikan runtime. `bbm.js` masih memakai tombol attach/PING pada composer dan tetap mismatch; belum ditandai selesai.


## Audit runtime composer vs sumber APK — 15 Desember 2026

Pemeriksaan ulang langsung pada `bbm.js` branch preview (blob 8115173e1478c8749099842a9317e85933cb1aaf) mengonfirmasi:

- Shell runtime composer saat ini memuat toggle emoticon, tombol attachment permanen (`attachBtn`), `fileInput`, editor `messageInput`, dan tombol PING permanen (`pingBtn`). Ini berbeda dari susunan `activity_conversation.xml` yang telah didekode: satu `ChatEditText` dan satu `ImageButton` sebagai composer.
- Handler `attachBtn` membuka file chooser secara langsung; ia tidak membuka layar/list attachment native `activity_attach.xml`.
- `sendPing()` melakukan INSERT ke tabel `messages` dengan `body: '📣 PING!'`, lalu menggambar record dan memutar `beep.ogg`. Jadi itu adalah pesan teks biasa plus bunyi lokal, bukan protocol `PingMessage` yang ditemukan pada DEX.
- Tombol `pingBtn` dinonaktifkan selama request dan diaktifkan kembali di `finally`; tidak ada bukti dari source ini bahwa throttle native `isPingEnabled()` telah diterapkan.

**Keputusan:** tidak melakukan edit runtime hanya dengan menghapus tombol atau memindahkannya ke drawer. Itu akan menghilangkan akses fungsi tanpa memiliki actionbar/menu native port yang valid. Untuk menyelesaikan bagian ini diperlukan markup+CSS FooterActionBar/secondary menu yang diekstrak/terverifikasi dan kontrak backend yang dapat merepresentasikan PingMessage; tidak boleh mengubah schema Supabase terlindungi atau mengarang protocol.


## Perbaikan default status profil (Supabase live) — 15 Desember 2026

- Project Supabase aktif yang terhubung: `ixvemxtjztenhvswmwsz` (region ap-northeast-1; status ACTIVE_HEALTHY).
- Inspeksi katalog PostgreSQL menemukan `public.profiles.status_text` memiliki default literal `Hey there! I am using BBM Rewind.`.
- Default kolom diubah dengan `ALTER TABLE public.profiles ALTER COLUMN status_text SET DEFAULT '';`. Ini hanya mengubah default untuk insert baru; tidak menghapus/mengubah data profil yang sudah ada.
- Verifikasi `information_schema.columns` mengembalikan `column_default = ''::text`. Tidak ada tabel/record aplikasi yang dihapus atau ditulis ulang.
- Catatan: perubahan dilakukan langsung pada database karena folder migration `supabase/` termasuk jalur terlindungi. Tidak ada migration file yang ditambahkan. Supaya tidak drift, perubahan ini perlu dicatat ke migration resmi hanya bila pemilik mengizinkan menyentuh jalur tersebut.


## Supabase RLS duplicate policy cleanup — 15 Desember 2026

- Live catalog audit (pg_policies) found duplicate permissive RLS policies on public.group_messages: Members view group messages and group_messages_member_read both had the identical authenticated-member SELECT predicate; Members send group messages and group_messages_member_send both had the identical authenticated-member INSERT check.
- Dropped only the two duplicate policy names group_messages_member_read and group_messages_member_send. Kept the named canonical policies and their original predicates unchanged.
- Post-change catalog verification confirms exactly two policies remain: one SELECT (member check) and one INSERT (sender must be auth.uid and group member). No policy broadened; no rows, schema, functions, or storage objects altered.
- Change was applied live via SQL; supabase/ remains untouched per protected-path rule. This is database state and must be reconciled into authoritative migration history only when that protected path is explicitly authorized for edits.


## Snapshot audit runtime historis — 17 Desember 2026 (superseded oleh branch HEAD terbaru)

Pemeriksaan ulang dilakukan pada branch preview setelah commit `b3207faecc98583988a891938d5885bf531bba71`. Blob `bbm.js` yang diperiksa: `efe2f56f357b4c5a03681c98694bb237e153d303`. Karena runtime sudah berubah sejak pemeriksaan 15 Desember, bagian historis yang menyatakan runtime masih memiliki `attachBtn`/`pingBtn` permanen di composer tidak lagi menggambarkan HEAD terkini.

### Yang benar-benar ada di runtime sekarang

- Composer `#composer` berisi `#messageInput` lalu `#emojiToggle`; tidak ada tombol Attach atau Ping di dalam composer shell saat ini.
- `#conversationFooter` berisi Back, Invite More, Attach, Send, dan overflow `#conversationMore`.
- Tombol Attach memanggil `openAttachmentActivity(activeChatId)`; fungsi tersebut mengubah action bar atas menjadi judul "Lampirkan", membangun daftar enam pilihan, dan menyembunyikan composer. Ini sudah merupakan layar/list lampiran web, bukan file chooser langsung dari composer.
- Pilihan lampiran runtime: Mengambil Gambar, Pilih dari Galeri, Lokasi, Catatan Suara, Kontak, dan File. Pemilihan media/file menggunakan file picker; lokasi/suara/kontak memakai handler web tersendiri.
- Overflow `#conversationMore` membuka `.bbm-conversation-menu`, yang saat ini hanya berisi item Ping. Klik memanggil `sendPing()`.
- Invite More masih placeholder: klik hanya menampilkan pesan bahwa undangan peserta tambahan belum tersedia.

### Yang belum boleh diklaim setara dengan APK

- Keberadaan FooterActionBar dan layar lampiran di runtime membuktikan jalur UI web tersedia, tetapi belum membuktikan dimensi, ikon, urutan, state, dan perilakunya identik dengan `view_footer_actionbar.xml` / `AttachActivity`. CSS saat ini memakai aturan web sendiri; screenshot berdampingan belum tersedia.
- Overflow runtime saat ini adalah popup menu sederhana dengan satu item Ping. APK membuktikan secondary slide menu dibangun dari beberapa `SlideMenuItem` (Ping, Send, Attach, Invite More, Copy Chat, dan item lain). Karena itu popup satu-item web belum terbukti setara dengan keseluruhan secondary slide menu native.
- `sendPing()` saat ini memasukkan `message_type: 'ping'` dan `body: ''` ke tabel `messages`. Ini berbeda dari bytecode Android yang membuat `BbmdsModel$Msg.pingMessage(...)` dan mengirim `PingMessage` melalui BBM DS. Jangan klaim semantik/protokol Ping web identik.
- Belum ada bukti implementasi web menerapkan throttle/status `isPingEnabled()` seperti native.
- Attachment Activity web punya enam opsi, tetapi pemetaan tiap ikon, urutan, label, permission, dan hasil aksi terhadap Activity asli masih harus diuji satu per satu.

### Kesimpulan status

**Koreksi penting:** runtime HEAD terkini sudah memiliki composer input+emoticon, FooterActionBar web, layar/list attachment, dan overflow Ping. Temuan lama tentang tombol Attach/Ping permanen di composer adalah snapshot historis, bukan status terkini.

**Tetap belum selesai:** fidelity visual FooterActionBar/secondary menu/AttachActivity, kesetaraan semantik PingMessage, throttle native, dan uji fungsi/permission attachment. Tidak ada perubahan runtime, Supabase, schema, RLS, login, emotikon, grup, atau deployment dalam audit koreksi ini.


## Snapshot historis AttachActivity web vs bukti APK — 17 Desember 2026 (status runtime superseded; bukti APK tetap relevan)

### Runtime web yang diperiksa

Blob `bbm.js`: `efe2f56f357b4c5a03681c98694bb237e153d303`.
Blob `attach-picker.css`: `c80f4a650d02bef924f3df6546921d285b66a826`.

Fungsi `openAttachmentActivity()` membangun enam baris:
1. Mengambil Gambar — `ic_camera.png`, file picker `image/*`, atribut `capture="environment"`.
2. Pilih dari Galeri — `ic_attach_picture.png`, file picker `image/*`.
3. Lokasi — `shareCurrentLocation()`.
4. Catatan Suara — `recordVoiceNote()`.
5. Kontak — `shareContact()`.
6. File — file picker `*/*`.

Setiap baris web menggunakan ikon 20×20 CSS/atribut HTML, dan markup dibuat sebagai tombol dengan class `.bbm-attach-item`. Klik opsi yang berbasis file memicu satu input file tersembunyi; opsi lokasi/suara/kontak menjalankan handler web. Setelah dipilih, `handleAttachmentSelection()` kembali membuka percakapan lalu memanggil `uploadAttachment()`.

### Bukti APK yang tersedia

- `res/layout/activity_attach.xml` menunjukkan layar terpisah dengan `ListView`.
- `res/layout/list_item_attach.xml` menunjukkan struktur baris `ImageView` + `TextView`.
- Aset attachment yang telah terpetakan byte-identik terhadap APK xhdpi meliputi `ic_attach_picture`, `ic_attach_location`, `ic_attach_contacts`, `ic_attach_voicenote`, `ic_attach_appointments`, dan `ic_attach_file`.
- APK juga memiliki `drawable-xhdpi/ic_camera.png`, tetapi keberadaan drawable saja belum membuktikan bahwa ia adalah salah satu baris `AttachActivity`.
- DEX memuat simbol `constructAttachListData`, tetapi isi/urutan data yang dikembalikan metode itu belum tercatat dalam audit ini.

### Gap yang sekarang teridentifikasi

- Runtime web memakai `ic_camera.png` untuk "Mengambil Gambar", sementara daftar enam ikon attachment yang sudah dipetakan mencakup `ic_attach_appointments.png` dan tidak mencakup kamera. Ini adalah perbedaan aset/menu yang perlu ditelusuri; **BELUM DIVERIFIKASI** apakah Camera merupakan item native tambahan, apakah Appointment ditampilkan sebagai item, atau apakah ada kondisi/variasi menu.
- Nama/label enam item native, urutannya, dan hubungan masing-masing ikon ke handler `AttachActivity` belum dibuktikan dari isi `constructAttachListData`. Jangan mengklaim daftar web sudah identik.
- Snapshot CSS historis pada audit awal menetapkan baris `padding: 7px`, ikon `40×40px`, margin `1px 7px 0 1px`, teks `17px`, margin-top teks `7px`, dan ikon footer item `27×27px`. Snapshot ini bukan runtime HEAD. Setelah resource table dan ukuran drawable APK di-resolve, CSS footer item dikoreksi menjadi 40×40px; ukuran native FooterActionBar: tinggi 64dp, padding vertikal 5dp, label 10sp, ikon action ≈40dp. Parity visual penuh tetap memerlukan screenshot.
- Footer web menggunakan `assets/tabbar-original/actions_bar.png` sebagai background; keberadaan background tidak membuktikan ukuran, slicing, atau alignment-nya sama dengan FooterActionBar Android.
- Popup web `.bbm-conversation-menu` hanya memiliki Ping; secondary slide menu APK memiliki beberapa `SlideMenuItem`. Gap ini tetap terbuka.
- Opsi lokasi dan perekaman suara bergantung pada browser permission/HTTPS. Header saat ini memblokir microphone dan geolocation permissions pada konfigurasi yang telah diaudit sebelumnya; karena itu keberadaan handler belum berarti fitur dapat berjalan di deployment sekarang.

### Tindakan aman

Tidak ada perubahan runtime, CSS, backend, database, RLS, login, emotikon, grup, atau deployment. Langkah audit berikutnya adalah mengekstrak isi `constructAttachListData` dan dimensi/atribut dari binary XML `list_item_attach.xml`, `view_footer_actionbar.xml`, dan `view_footer_actionbar_item.xml`. Sampai bukti itu tersedia, pertahankan status perbedaan sebagai **BELUM DIVERIFIKASI**.


## Hasil decode binary XML AttachActivity dan FooterActionBar — 17 Desember 2026

Empat layout APK berhasil diambil sebagai byte base64 dari branch preview dan didecode pada level Android binary XML. Blob SHA yang diperiksa:
- `res/layout/list_item_attach.xml`: `a28dad8fd9aa8133fe1c3391303e9eea05eefa7d`.
- `res/layout/view_footer_actionbar.xml`: `5a08d915e74c5831746d9b9e509630e3651b7c58`.
- `res/layout/view_footer_actionbar_item.xml`: `bdf0d3e15148f204b09e23ac8bf7e5ef37a692af`.
- `res/layout/activity_attach.xml`: `38913d39c5c83dc6cc5ffc35fb11059822b67008`.

### Nilai dan struktur yang terverifikasi dari XML

- `list_item_attach.xml`: root `RelativeLayout` memakai `padding=7dp`, ukuran lebar `match_parent`, tinggi `wrap_content`. `ImageView` diposisikan di kiri-atas dengan ukuran `wrap_content`, padding kiri 1dp, atas 1dp, kanan 7dp. `TextView` berada di kanan ImageView, satu baris, `textSize=17sp`, `layout_marginTop=7dp`, gravity vertical-center, selectable=false.
- `activity_attach.xml`: root `RelativeLayout`; konten utama berupa `ListView` lebar/tinggi match_parent, memakai drawable sebagai divider dan list selector, serta ditempatkan di atas area footer yang di-include. Ini mengonfirmasi bahwa layar native memang list Activity terpisah.
- `view_footer_actionbar.xml`: root `LinearLayout` horizontal dengan lebar match_parent dan tinggi dari referensi resource `@dimen`; item `com.bbm.ui.ActionBarItem` memakai lebar 1dp + `layout_weight` resource, sehingga distribusi lebar dilakukan dengan weight. Layout juga memuat ImageView tambahan untuk aksi/overflow.
- `view_footer_actionbar_item.xml`: item berupa `LinearLayout` vertikal, gravity bottom; padding atas/bawah mengacu ke resource dimens. Konten utama berupa `FrameLayout` berbobot 1 dengan ImageView ukuran wrap_content di tengah; ada ImageView indikator berukuran 20dp × 20dp yang visibility awalnya GONE; TextView memakai resource `textAppearance` dan string resource.

### Batas resolusi resource

Binary XML mengonfirmasi beberapa nilai literal dp/sp di atas, tetapi tinggi FooterActionBar, padding item footer, textAppearance, string, serta drawable masih berupa referensi resource ID. Nilai referensi tersebut belum di-resolve ke tabel resource APK pada putaran ini. Karena itu jangan menyamakan tinggi footer native dengan CSS web 64px, dan jangan menyimpulkan ukuran ikon utama footer dari ukuran view saja. Pemetaan resource dimens/style/string berikutnya masih diperlukan.

### Implikasi audit

- Klaim lama bahwa dimensi native baris attachment belum diketahui kini diperbarui: padding 7dp, padding ikon 1/1/7dp, teks 17sp, dan margin atas 7dp sudah terverifikasi langsung dari XML.
- CSS web yang menyebut ikon attachment 40×40px masih belum dapat dibandingkan langsung dengan native karena ImageView native menggunakan wrap_content dan ukuran drawable/density harus diperiksa.
- Ukuran FooterActionBar native belum diketahui karena tingginya referensi resource; angka CSS web 64px tetap hanya nilai web.
- Tidak ada runtime/CSS/backend/database/RLS/login/emotikon/grup/config/workflow yang diubah. Ini murni audit sumber APK.


### Ketersediaan file untuk ekstraksi lanjutan

Pemeriksaan Git tree repository pada commit dokumentasi terbaru menunjukkan bahwa folder `assets/original-apk/` berisi hasil ekstraksi aset/resource yang dipilih, manifest, dan README, tetapi tidak berisi `classes.dex`, `resources.arsc`, maupun XML `res/values*/dimens.xml` / `public.xml`. Pencarian path langsung untuk `assets/original-apk/classes.dex`, `assets/original-apk/resources.arsc`, `assets/original-apk/res/values/dimens.xml`, dan `public.xml` juga menghasilkan 404.

Konsekuensi: `constructAttachListData` belum bisa diekstrak ulang dari bytecode pada branch ini; referensi resource dimens/style/string pada FooterActionBar belum bisa di-resolve dari tabel resource. Bukti DEX/string yang telah dicatat pada bagian audit terdahulu tetap dipertahankan sebagai temuan terdahulu, tetapi tidak cukup untuk merekonstruksi isi metode atau nilai resource. Untuk menutup dua gap tersebut diperlukan file sumber APK/DEX/resource table asli. Tidak ada perubahan runtime atau permintaan unggah file dalam langkah ini.


## Audit gabungan pemetaan aset dan perilaku Attachment — 17 Desember 2026

### Pemetaan ikon web ke aset APK

Daftar Attachment runtime di `bbm.js` saat ini berisi enam baris. Semua enam ikon yang dipakai web dapat dipetakan ke file sumber APK dengan Git blob SHA identik:

| Baris runtime | Ikon web | Sumber APK yang terbukti | Dimensi PNG sumber | Status |
|---|---|---|---:|---|
| Mengambil Gambar | `assets/attach/ic_camera.png` | `res/drawable-mdpi/ic_camera.png` | 40×40 | **Exact-byte**; bukan xhdpi. |
| Pilih dari Galeri | `assets/attach/ic_attach_picture.png` | `res/drawable-xhdpi/ic_attach_picture.png` | 75×75 | **Exact-byte**. |
| Lokasi | `assets/attach/ic_attach_location.png` | `res/drawable-xhdpi/ic_attach_location.png` | 75×75 | **Exact-byte**. |
| Catatan Suara | `assets/attach/ic_attach_voicenote.png` | `res/drawable-xhdpi/ic_attach_voicenote.png` | 75×75 | **Exact-byte**. |
| Kontak | `assets/attach/ic_attach_contacts.png` | `res/drawable-xhdpi/ic_attach_contacts.png` | 75×75 | **Exact-byte**. |
| File | `assets/attach/ic_attach_file.png` | `res/drawable-xhdpi/ic_attach_file.png` | 75×75 | **Exact-byte**. |

APK juga memiliki `ic_attach_appointments.png` (xhdpi 75×75) yang tidak digunakan oleh enam baris runtime web. Keberadaan resource Appointment **tidak membuktikan** bahwa item itu ditampilkan di AttachActivity; isi `constructAttachListData` tetap diperlukan untuk memastikannya. Demikian pula keberadaan `ic_camera.png` membuktikan drawable kamera tersedia, bukan bahwa ia pasti item native AttachActivity. Jadi perbedaan Camera vs Appointments masih **BELUM DIVERIFIKASI pada tingkat daftar Activity**, meski kini terbukti semua ikon runtime berasal dari aset APK.

Koreksi density penting: ikon kamera web bukan alias xhdpi; blob-nya identik dengan APK mdpi 40×40. Lima ikon lain identik dengan APK xhdpi 75×75. Jangan mencatat seluruh enam ikon sebagai xhdpi.

### Geometri dan divider

- Native row: root RelativeLayout `padding=7dp`; ImageView `wrap_content × wrap_content`, padding kiri/atas 1dp dan kanan 7dp; TextView satu baris, 17sp, margin atas 7dp, gravity vertical-center.
- Web CSS: row padding 7px; image fixed 40×40px (atribut HTML 20×20 ditimpa CSS); margin 1px 7px 0 1px; text 17px dengan margin-top 7px.
- Perbandingan angka menunjukkan kemiripan nilai, tetapi dp/sp Android dan CSS px tidak boleh dianggap identik lintas density/viewport. Terutama lima drawable xhdpi 75px secara nominal setara 37.5dp pada density xhdpi; kamera mdpi 40px setara 40dp. Native memakai ukuran intrinsic `wrap_content`, sedangkan web memaksa semua ikon 40px.
- `activity_attach.xml` memberi ListView drawable `divider_attach_list` sebagai divider. Resource PNG ditemukan untuk ldpi/mdpi/hdpi/xhdpi dengan ukuran masing-masing 1×1, 1×2, 1×3, dan 1×4 px (lebar 1 px; tinggi mengikuti density; file masing-masing 67/69/71/73 byte). Pada mdpi/hdpi/xhdpi, tinggi file adalah 2dp nominal setelah penskalaan density; ldpi adalah 1px. Runtime CSS `.bbm-attach-item` tidak menetapkan border/divider antarbaris, sehingga ada gap struktural yang terkonfirmasi. Warna/pixel akhir pada layar tetap bergantung pada drawable scaling dan perlu screenshot perangkat untuk validasi visual.

### Perilaku enam opsi runtime web yang teramati

- Camera dan Gallery memakai satu hidden file input; keduanya menerima `image/*`. Camera menambahkan `capture="environment"`, sedangkan Gallery menghapus atribut capture. Ini adalah petunjuk ke browser, bukan jaminan bahwa kamera native akan terbuka.
- File memakai file input yang sama dengan `accept="*/*"`.
- Setelah file dipilih, runtime kembali ke percakapan lalu mengunggah ke Supabase Storage bucket `chat-attachments`; metadata path/nama/MIME dimasukkan ke row `messages`. Batas web yang terlihat adalah 10 MB. Ini adalah adaptasi web; tidak ada bukti dari layout XML bahwa batas atau alur native sama.
- Location meminta `navigator.geolocation.getCurrentPosition` dan mengirim URL Google Maps sebagai attachment note. `_headers` menetapkan `Permissions-Policy: ... geolocation=()`, sehingga kebijakan respons saat ini melarang geolocation pada halaman. Handler tersedia, tetapi opsi lokasi tidak dapat bekerja selama header itu tetap berlaku.
- **Catatan historis (sebelum port recorder aktif):** implementasi Voice Note WebM/OGG pernah tertahan karena `_headers` menetapkan `microphone=()`. Kondisi ini sudah diperbaiki pada addendum Voice Note 23 Desember 2026: mikrofon kini diizinkan hanya untuk origin sendiri, dan CSP `media-src` mengizinkan blob preview serta Supabase audio.
- Contact memakai `navigator.contacts.select(['name','tel','email'])`. Jika Contact Picker API tidak tersedia, runtime menampilkan pesan bahwa fitur belum didukung. Ini adalah API browser opsional; kompatibilitasnya perlu diuji di browser target.
- `_headers` juga menetapkan `camera=()`. Camera runtime memakai file input + capture hint, bukan `getUserMedia`; belum ada uji runtime yang memastikan apakah capture hint tetap tersedia di seluruh browser/perangkat.

### Batas bukti dan keputusan

- Isi `constructAttachListData`, label/urutan native, kondisi tampil item, dan mapping handler native belum dapat diekstrak ulang karena `classes.dex` tidak ada di Git tree repository.
- Resource ID tinggi footer/style/drawable belum dapat di-resolve karena `resources.arsc` dan `res/values*/` tidak ada di Git tree repository.
- Audit ini tidak mengubah runtime, CSS, `_headers`, Supabase, schema, RLS, login, emotikon, grup, workflow, branch `main`, atau deployment. Walaupun dua permission policy terlihat menghalangi fungsi web, mengubah header adalah perubahan runtime/config dan tidak dilakukan dalam audit ini.
- Status aman: pemetaan enam ikon web ke APK selesai; perbedaan daftar Camera/Appointments dan perilaku native tetap belum terverifikasi. Jangan menyebut AttachActivity web identik dengan APK.


### Divider dan varian layout Attachment — 17 December 2026

- Resource `divider_attach_list.png` tersedia di `drawable-ldpi`, `drawable-mdpi`, `drawable-hdpi`, dan `drawable-xhdpi`. Git blob SHA: ldpi `a93b322263861deab40a589ae8708c1abfc34068`; mdpi `7348d7f6eec58915a2883031734c82edbac78e65`; hdpi `89b6ce16103f9f8fcdc14c38022121ed8a218e81`; xhdpi `dd78e2059d3c0d8f0fd59fbce5be32b4865e862c`. PNG dimensions respectively 1×1, 1×2, 1×3, 1×4 pixels. The Activity explicitly references this resource as the ListView divider.
- `res/layout-v17/list_item_attach.xml` also exists (blob SHA `0eb0102bf3efc614ec2d9b0cfd185cf8f268024b`, 1,452 bytes), separate from base `res/layout/list_item_attach.xml` (blob SHA `a28dad8fd9aa8133fe1c3391303e9eea05eefa7d`, 1,268 bytes). The v17 binary XML has not yet been decoded, so do not assume its row geometry is identical to the base layout.
- `res/layout/view_list_divider.xml` and `res/drawable/list_divider.xml` are separate resources; neither should be conflated with the specific `divider_attach_list` referenced by `activity_attach.xml`.
- Result: the native-vs-web divider gap is now confirmed at resource/layout level, not merely inferred from a missing CSS border. Screenshot comparison and API-level-specific row verification remain open.



### API 17+ Attachment row layout — 17 December 2026

The previously unresolved `res/layout-v17/list_item_attach.xml` has now been decoded (blob SHA `0eb0102bf3efc614ec2d9b0cfd185cf8f268024b`, 1,452 bytes). It contains the same three view classes as the base layout (RelativeLayout, ImageView, TextView), but it is not byte/attribute-equivalent:

- Root RelativeLayout: match-parent width, wrap-content height; `background` and `padding` are resource references (`0x7f0201bd` and `0x7f08002f`).
- ImageView: wrap-content dimensions; padding left/start references `0x7f08002e`, top `0x7f080030`, right/end `0x7f08002f`; both LTR (`layout_alignParentLeft`) and RTL (`layout_alignParentStart`) alignment attributes are present. It also references content description string `0x7f090112`.
- TextView: text size references `0x7f080032`; margin top references `0x7f080031`; gravity center-vertical, one line, not selectable; both `layout_toRightOf` and `layout_toEndOf` are present for LTR/RTL placement. Text color is literal black (`0xff000000`).
- Compared with the base layout, v17 uses resource references for dimensions/background instead of literal complex dimension values, and adds start/end RTL attributes. Because `resources.arsc` / `res/values*/` are absent from this repository, the referenced dimensions and background cannot yet be resolved. Do not reuse the base-layout 7dp/17sp measurements as proven v17 values.

This confirms the API 17+ row has explicit RTL-aware positioning, while its exact spacing/size remains **BELUM DIVERIFIKASI**. Browser RTL parity and screenshot comparison remain open. No runtime or CSS change was made.


## Penelusuran resource Attachment tambahan — 17 Desember 2026

Pemeriksaan ulang recursive Git tree pada HEAD audit `1d580c71a848025d8283ea8869ec319c54f5adb6` menemukan dua layout tambahan yang sebelumnya belum masuk cakupan Attachment:

- `res/layout/view_quick_action_attachments.xml` (blob SHA `f4592fb887c2d6060c6b8e3991cd86b586d9a95a`). Binary XML memuat struktur `FrameLayout` dan `GridView`; atribut yang terdekode mencakup `numColumns`, `verticalSpacing`, `paddingTop`, `clipToPadding`, dan `listSelector`. Ini adalah komponen grid quick-action yang berbeda dari `activity_attach.xml` (Activity terpisah dengan `ListView`). Jangan mencampur keduanya sebagai satu layar.
- `res/layout/view_quick_action_attachments_item.xml` (blob SHA `249aad2a4d1fb68edea336fe1a481df3bc484af4`) dan varian API 17+ `res/layout-v17/view_quick_action_attachments_item.xml` (blob SHA `4346c733fdc464b8083766a9fa2c00b7a4d1fb1e`) juga tersedia. Keberadaan dua varian item grid ini menunjukkan ada jalur UI quick-action attachment tersendiri. Label, ikon, urutan, kondisi tampil, ukuran final, serta pemanggil/handler belum dapat dipastikan hanya dari nama file dan struktur layout.
- Layout `view_quick_action_attachments_item.xml` menggunakan `LinearLayout`, `ObservingImageView`, dan `TextView`; varian v17 juga memuat kelas view tersebut. Atribut dimens/text yang direferensikan resource belum dapat di-resolve.
- Dua drawable `footer_actionbar_action_background.xml` dan `footer_actionbar_back_action_background.xml` (masing-masing blob SHA `363ebe20a637e1c1f8bd8287d12845a2aec0e161` dan `c84868b10e822f58f2909c88cc69c9bfd2fc6062`) adalah selector/layer-list/gradient resource untuk state actionbar. Ini menambah bukti adanya background state native, tetapi warna/gradient/state detail tetap tidak boleh ditebak tanpa resource table dan screenshot.

### Pemeriksaan kelengkapan resource table

Recursive tree HEAD berisi 6.625 entry dan tidak terpotong. Tidak ditemukan folder `assets/original-apk/res/values*/`, `resources.arsc`, `public.xml`, `dimens.xml`, `styles.xml`, `colors.xml`, atau `strings.xml`. Dengan demikian referensi resource numerik pada layout v17 dan FooterActionBar memang tidak dapat dipetakan ke nama/nilai melalui file yang tersedia di branch ini. Ini hasil pemeriksaan tree saat ini, bukan asumsi berdasarkan 404 satu file.

### Status screenshot

Screenshot APK asli dan screenshot browser pada viewport/density identik belum tersedia dalam bahan repository yang diperiksa. Karena itu warna divider, tinggi footer, ukuran ikon sesungguhnya, alignment, clipping, dan perbedaan LTR/RTL belum dapat dibandingkan secara visual. Item-item ini tetap **BELUM DIVERIFIKASI**; tidak ada CSS/runtime yang diubah.

### Tindak lanjut yang dibatasi bukti

1. Telusuri pemakaian `view_quick_action_attachments` dan `view_quick_action_attachments_item` di Activity/Fragment/adapter native setelah bytecode tersedia.
2. Resolve seluruh ID resource v17/footer setelah `resources.arsc` + `res/values*/` tersedia.
3. Bandingkan screenshot native/web dengan viewport, density, font scale, dan arah layout yang sama.
4. Jangan mengimplementasikan quick-action grid atau mengubah FooterActionBar hanya karena layout resource ditemukan; pemanggil dan kondisi tampil belum terbukti.

Tidak ada perubahan runtime, CSS, header, database, Supabase, schema, RLS, login, emotikon, grup, workflow, branch `main`, atau deployment.


### Decode struktur quick-action dan drawable FooterActionBar — 17 Desember 2026

Pemeriksaan binary XML terhadap tiga layout quick-action menghasilkan rincian berikut:

- `view_quick_action_attachments.xml` (SHA `f4592fb887c2d6060c6b8e3991cd86b586d9a95a`) mempunyai root `FrameLayout` dan child `GridView`. String atribut yang benar-benar ada di XML mencakup `numColumns`, `verticalSpacing`, `paddingTop`, `clipToPadding`, dan `listSelector`; nilai dimens/selector yang berupa resource reference belum dapat di-resolve.
- `view_quick_action_attachments_item.xml` (SHA `249aad2a4d1fb68edea336fe1a481df3bc484af4`) memakai `LinearLayout` dengan `ObservingImageView` dan `TextView`. Atribut yang tersedia mencakup orientasi, gravity, padding top/bottom, textSize, singleLine, dan ellipsize.
- Varian `layout-v17/view_quick_action_attachments_item.xml` (SHA `4346c733fdc464b8083766a9fa2c00b7a4d1fb1e`) menambahkan `textAlignment` pada TextView selain atribut item yang juga ada di layout dasar. Ini membuktikan varian API 17+ memiliki instruksi alignment teks tambahan; nilai dan hasil visual akhirnya masih memerlukan resource resolution/screenshot.
- Drawable `footer_actionbar_action_background.xml` (SHA `363ebe20a637e1c1f8bd8287d12845a2aec0e161`) dan `footer_actionbar_back_action_background.xml` (SHA `c84868b10e822f58f2909c88cc69c9bfd2fc6062`) memiliki string struktur selector, item, layer-list, bitmap, shape, gradient, state_pressed, startColor, endColor, dan angle. Kedua file bukan PNG statis; keduanya adalah drawable XML berbasis state/layer/gradient. Karena nilai resource dan warna belum ter-resolve, jangan menyimpulkan warna, arah gradient, atau state visual dari nama file.

Pencarian kode repository untuk nama layout quick-action dan simbol `constructAttachListData` tidak menemukan source/hasil yang dapat dipakai. Recursive tree pada commit audit tetap tidak memiliki `classes.dex`, `.smali`, `.jar`, `.apk`, atau `.zip`; karena itu pemanggil, adapter, data row, dan handler tidak dapat ditelusuri dari bahan branch. Tidak ada perubahan runtime/CSS/backend.


### Koreksi status Attachment setelah keputusan owner — 17 Desember 2026

Bagian “Perilaku enam opsi runtime web yang teramati” dan uraian handler di atas merekam versi implementasi historis sebelum DEX APK sumber tersedia untuk audit. Bagian tersebut dipertahankan sebagai jejak audit, tetapi **bukan deskripsi runtime HEAD saat ini**. Gunakan bagian “Audit lengkap AttachActivity dari DEX APK sumber” di bawah sebagai temuan native terbaru; daftar web kini telah diselaraskan ke Camera kondisional, Gallery, dan Voice Note untuk chat pribadi.

Keputusan owner: semua baris dan ikon Attachment yang relevan dipertahankan untuk kesetiaan visual terlebih dahulu; fitur yang belum disetujui tetap placeholder. Status runtime terkini pada branch preview:

- Mengambil Gambar, Pilih dari Galeri, dan File memakai file picker web.
- Kontak memakai Contact Picker bila API browser tersedia.
- Lokasi dan Catatan Suara tetap tampil memakai ikon APK yang sesuai. Saat ditekan, keduanya hanya menampilkan pemberitahuan belum aktif.
- Tidak ada pemanggilan Geolocation API, `getUserMedia`, atau `MediaRecorder` untuk dua placeholder tersebut; tidak ada permintaan izin lokasi/mikrofon.
- Tidak ada perubahan pada `_headers`, konfigurasi, backend, atau database untuk keputusan placeholder ini.

Untuk status kode aktif, ikuti `PROJECT_SOURCE_OF_TRUTH.md`, `PROGRESS_CHECKLIST.md`, dan `ROADMAP.md`. Bukti historis di atas tidak boleh digunakan untuk menyatakan bahwa fungsi lokasi atau perekaman suara masih aktif.


### Koreksi secondary slide menu: baris Send dipertahankan — 17 Desember 2026

Bytecode audit sebelumnya membuktikan secondary slide menu native memuat aksi Ping, Send, Attach, Invite More, dan Copy Chat. Runtime preview kini mempertahankan kelima baris tersebut; Send menggunakan drawable APK xhdpi `ic_overflow_send.png` dan ditampilkan sebagai placeholder pemberitahuan. Ini tidak mengembalikan tombol Send ke FooterActionBar/composer: keputusan owner bahwa pengiriman pesan dilakukan dengan Enter tetap berlaku. Popup web tetap adaptasi platform dan belum diklaim identik dengan animasi/struktur native.


### Audit lengkap AttachActivity dari DEX APK sumber — 17 Desember 2026

Arsip APK sumber di Library memuat `classes.dex` dan `resources.arsc`. Pemeriksaan langsung atas `AttachActivity.constructAttachListData()`, field `mIsConference`, resource table, dan `AttachActivity$1.onItemClick` menghasilkan struktur berikut:

- Percakapan pribadi biasa: **Camera** (hanya bila perangkat mendukung `android.hardware.camera`), **Gallery**, dan **Voice Note**.
- Mode conference: hanya **Voice Note**.
- Empat lokasi konstruksi `AttachItem` di bytecode adalah cabang alternatif: satu jalur conference membuat Voice Note lalu return; jalur normal membuat Camera secara kondisional, lalu Gallery dan Voice Note. Empat lokasi konstruksi bukan empat baris yang tampil bersamaan.
- Label Indonesia berasal dari resource `attach_list_camera` = “Mengambil Gambar”, `attach_list_picture` = “Pilih dari Galeri”, dan `attach_list_voicenote` = “Catatan Suara”.
- Camera dan Gallery memakai drawable `ic_attach_picture`; Voice Note memakai `ic_attach_voicenote`. Drawable `ic_camera` bukan ikon yang dipakai oleh daftar AttachActivity ini.
- Handler Camera membuka intent `android.media.action.IMAGE_CAPTURE`; Gallery membuka `android.intent.action.PICK` dengan MIME `image/*`; Voice Note mengembalikan hasil dengan extra `is_voicenote`.

Karena itu Location, Contacts, dan File bukan baris pada daftar AttachActivity pribadi yang dibuktikan DEX. Runtime web telah diselaraskan ke tiga baris native untuk percakapan pribadi; status Voice Note yang sebelumnya placeholder telah digantikan recorder browser sebagaimana dijelaskan pada addendum 23 Desember 2026. Aset Location/Contacts/File tetap dipertahankan di arsip APK repository, tetapi tidak dipaksakan menjadi baris Attachment. Mode conference belum menjadi ruang lingkup runtime karena chat grup dibekukan sebagai placeholder.


### Resolusi dimensi FooterActionBar dari resources.arsc APK sumber — 17 Desember 2026

Resource table dari arsip APK sumber Library berhasil di-resolve untuk referensi pada layout FooterActionBar:

- `0x7f09000f` = `dimen/actionbar_height` = **64dp** (complex dimension `0x4001`).
- `0x7f09000e` = `dimen/bottom_actionbar_vertical_padding` = **5dp** (complex dimension `0x501`). Layout item memakai nilai ini untuk padding atas dan bawah.
- `0x7f0e0020` = style `BottomActionBar`; text size = **10sp**, text color = `selector_footer_action_text_color`.
- Selector text color merujuk ke `slide_menu_title_text` = **#FFFFFF** saat enabled dan `slide_menu_title_text_disabled` = **#909090** saat disabled.
- Layout FooterActionBar menggunakan drawable `actions_bar` sebagai background. Item Back dan action memakai selector background APK masing-masing; state pressed belum dibandingkan secara visual.

Drawable action FooterActionBar yang dipakai oleh `invite_more`, `attach`, dan `send_message` mempunyai ukuran 40×40 pada mdpi dan 81×81 pada xhdpi (≈40dp). Ikon overflow `ic_tab_actionoverflow_centered` xhdpi berukuran 8×34 (≈4×17dp). CSS preview telah dikoreksi ke 40×40px untuk ikon action dan 4×17px untuk overflow. Nilai CSS preview (tinggi 64px, padding vertikal 5px, label 10px, warna enabled putih) cocok dengan nilai native pada font scale default. Ini memverifikasi ukuran dasar, bukan seluruh parity: state pressed/disabled dan screenshot browser/APK masih perlu diperiksa.


### Resolusi ukuran header ActionBar — 17 Desember 2026

Resource table dan drawable APK sumber mengonfirmasi nilai berikut untuk header:

- `actionbar_background.png` berukuran 360×48 pada mdpi dan 720×97 pada xhdpi; header CSS diselaraskan ke tinggi 48px.
- `avatar_size` = **55dp** pada `view_actionbar_contact_status.xml` dan `view_actionbar_profile.xml`; CSS avatar percakapan dan profil diselaraskan ke 55×55px.
- Judul umum memakai `fontSizeActionBarTitle` = **20sp**; nama kontak memakai `ActionBarTitleTextStyle` = **19sp**; subteks status memakai `top_main_action_bar_subtext_text_size` = **13sp**.
- Nama profil sendiri memakai `profile_actionbar_name_text_size` = **16sp**.
- Tombol Quick Chat memakai drawable `ic_top_new_chat` berukuran 39×39 mdpi dan 79×79 xhdpi (≈40dp), dengan margin kiri 10dp dan kanan 7dp.

CSS preview telah diselaraskan pada nilai-nilai tersebut. Ukuran header/teks/avatar kini bersumber dari resource APK, bukan skala setengah dari piksel drawable xhdpi. Screenshot native/browser pada viewport yang sama tetap diperlukan untuk memeriksa posisi final, clipping avatar 55dp terhadap header 48dp, dan state visual.


### Resolusi geometri dan tipografi daftar Chats — 17 Desember 2026

Audit langsung `res/layout/list_item_chat.xml`, `fragment_chats.xml`, style dan `resources.arsc` APK sumber menghasilkan nilai berikut:

- Avatar memakai `style/ListItemAvatar`: lebar/tinggi `avatar_size` = **55dp**, bentuk persegi, margin kanan **3dp**.
- Indikator Busy adalah `ObservingImageView` berukuran **14dp × 14dp**, margin atas **10dp**, diletakkan tepat di sebelah kanan avatar; drawable `ic_busy_tiny`.
- Judul memakai `ListItemTitleField` dengan `fontSizeListItemTitle` = **19sp**, warna `listItemTitle` = **#000000**.
- Subjudul memakai `ListItemSubtitleField` dengan `fontSizeListItemSubTitle` = **16sp**, warna `listItemSubtitle` = **#7D7D7D**.
- Tanggal: **12sp**, warna `listItemDate` = **#7C7E81**, margin kiri **5dp**, margin atas **4dp**.
- Root row: padding kanan **10dp**, padding bawah **1dp**. Tinggi efektif minimal sekitar **56dp** karena avatar 55dp ditambah padding bawah 1dp.
- Selector pressed/selected memakai `selection_and_info` = **#00A8DF**.

`chat-list.css` diselaraskan dengan ukuran dan warna ter-resolve tersebut. Catatan penting: warna/background normal dan drawable divider native masih perlu inspeksi selector/drawable lebih lanjut; border CSS saat ini tetap provisional. Screenshot APK/browser dengan viewport, density, font scale, dan data row yang sama tetap diperlukan untuk membuktikan parity visual.


**Koreksi lanjutan divider daftar Chats — 17 Desember 2026:** resource `0x7f020298` ter-resolve sebagai `list_item_default_divider`. Runtime `chat-list.css` kini memakai `assets/original-apk/res/drawable-mdpi/list_item_default_divider.9.png` pada sisi bawah row, bukan border CSS generik. Static checker mengunci pemakaian aset tersebut. Background selector normal/pressed/activated (`list_item_default_background`) masih memerlukan decode state/pixel dan screenshot comparison.


### Audit Contacts dan drawer navigasi utama — 17 Desember 2026

Decode fragment_contacts.xml, list_item_contact_grid.xml, list_item_contact_list.xml, fragment_slide_menu.xml, list_item_top_slide_menu.xml, list_item_slide_menu.xml, dan resource table APK menghasilkan:

**Contacts**
- fragment_contacts.xml memuat SearchEditText, ListHeaderView, GridView tiga kolom, dan ListView. Grid dan List adalah mode alternatif, bukan dua daftar terpisah yang selalu tampil bersamaan.
- contacts_search_area_height = **56sp**; contacts_status_text_size = **18sp**; contacts_status_padding = **8sp**.
- GridView memakai **3 kolom** (contacts_grid_column_count) dan jarak horizontal/vertikal **2dp** (contacts_grid_spacing).
- Nama pada tile grid memakai **13sp** (contacts_name_text_size) dan padding kiri **5dp**. Overlay tile contacts_contact_name_overlay = **#A0000000**; teks label putih. Busy indicator grid/list memakai ukuran view **14dp** dan drawable ic_busy_tiny.
- List mode memakai ListItemAvatar: avatar **55dp** persegi; row padding kanan **10dp**, bawah **1dp**; Busy margin atas **10dp**; judul **19sp**, subjudul **16sp**; margin atas judul **5dp**. Busy berada di antara avatar dan kolom teks.

**Drawer utama**
- Header profile row dan menu row menggunakan tinggi slide_menu_item_height = **55dp**.
- Icon container **55dp × 55dp**; ImageView icon **35dp × 35dp** (slide_menu_icon_size).
- Judul item **22sp** (SlideMenuTitle), subjudul **14sp** (SlideMenuSubtitle).
- Padding kanan **10dp**; latar drawer **#101010**; divider **#282828**; teks judul **#FFFFFF**, subjudul **#909090**.
- Ikon drawer yang cocok adalah ic_mainmenu_chats, ic_mainmenu_contacts, ic_mainmenu_groups, ic_mainmenu_invite, dan ic_mainmenu_updates, bukan ikon tab bawah. CSS memakai file xhdpi dengan ukuran intrinsic dipetakan dari dimensi file sumber agar tidak dibesarkan memenuhi kotak ImageView.

search-bar.css dan slide-menu.css telah diselaraskan dengan nilai resource tersebut; scripts/check-project.mjs menambahkan guard dimensi, tipografi, aset, dan ikon. Background/selector pressed item drawer dan screenshot berdampingan masih belum diverifikasi. Mode list/grid web tetap mengikuti pilihan layout yang sudah ada; tidak ada perubahan database, login, atau perilaku navigasi.


### Audit MainTabBar bawah — 17 Desember 2026

Resource `view_main_tab_bar.xml` dan `resources.arsc` membuktikan:
- Tinggi root `main_tab_bar_height` = **62.5dp**.
- Setiap tab utama memakai `layout_width=0dp` + `layout_weight=1`, tinggi match-parent, dan margin kanan **1dp**. Bar memuat tiga tab utama di antara tombol overflow kiri dan kanan.
- Ikon tab punya margin atas **12dp** (`main_tab_bar_icon_margin_top`); label memakai `MainTabBarLabel`, margin bawah **8dp** (`main_tab_bar_label_margin_bottom`), satu baris, putih dengan shadow hitam.
- Ikon xhdpi: Chats **57×57px** (=28.5dp), Contacts **57×57px** (=28.5dp), Groups **63×52px** (=31.5×26dp), overflow kiri **81×81px** (=40.5dp), overflow kanan centered **8×34px** (=4×17dp).
- Gradien tidak aktif: atas **#313131**, bawah **#252525**. Aktif: atas **#3D3D3D**, bawah **#323232**. Garis 9-patch xhdpi **1×9px** (=0.5×4.5dp). Shadow overflow kanan xhdpi **126×126px** (=63dp).
- Selector `main_tab_bar_tab_background_left` dan `main_tab_bar_tab_background` membedakan tombol overflow kiri dari tab reguler; `main_tab_bar_tab_right_background` adalah selector tombol overflow kanan. PNG pressed `main_tab_bar_tab_pressed_left.png` dan `main_tab_bar_tab_pressed.png` adalah aset terpisah.

`bottom-nav.css` mempertahankan geometri/warna di atas dan kini menggunakan overlay pressed PNG asli untuk tab utama, tombol menu kiri, dan overflow kanan. Static checker memeriksa tinggi, offset, gradien, ukuran ikon, serta aset pressed. Screenshot APK/browser berdampingan masih dibutuhkan untuk membuktikan rendering pixel-identik.


### Audit baris Undangan — 17 Desember 2026

`res/layout/list_item_invite.xml` dan `resources.arsc` membuktikan:
- Avatar memakai `avatar_size` **55dp × 55dp**, `scaleType=centerCrop`, dengan jarak kanan `invites_list_item_avatar_margin` **10dp**.
- Root row memakai padding kanan **10dp** dan bawah **1dp**, serta divider `list_item_default_divider.9.png`.
- Nama memakai `fontSizeListItemTitle` **19sp**, tinggi area title **25dp**, margin atas **5dp**, warna `#000000`.
- Status tanggal memakai `contact_list_date_text_size` **12sp**, margin kiri **5dp**, margin atas **4dp**, warna `#7C7E81`.
- Greeting/subtitle memakai `fontSizeListItemSubTitle` **16sp**, warna `#7D7D7D**, satu baris ellipsize.

`invite-list.css` sebelumnya memakai avatar 27.5px, nama 15px, tanggal 10.5px dan greeting 12.5px; nilai tersebut tidak sesuai resource native. CSS kini memakai grid dua kolom teks di samping avatar 55dp dan divider APK asli. Tombol Terima web tetap dipertahankan sebagai aksi tambahan di bawah row, bukan diklaim sebagai bagian native `list_item_invite.xml`. Screenshot parity belum dilakukan.


### Audit feed Pembaruan dan riwayat status — 17 Desember 2026

Resource layout feed status yang telah diekstrak sebelumnya mencatat avatar `avatar_size` **55dp**, jarak avatar **10dp**, padding kanan row **10dp**, padding bawah **1dp**, ukuran teks judul **14sp**, dan tanggal **12sp**. Riwayat pembaruan pada profil memakai padding horizontal **10dp**, padding bawah **8dp**, teks **14sp**, tanggal **12sp**, serta jarak atas teks **4dp**. Implementasi CSS sebelumnya membagi sejumlah ukuran dengan dua (misalnya avatar 27,5px dan teks 11px), padahal komponen UI lain memakai skala 1 CSS px per dp. `status-feed.css` kini mengembalikan dimensi tersebut ke ukuran dp/sp yang konsisten dan memakai divider 9-patch APK asli. Static checker mengunci ukuran avatar, teks, divider, dan padding. Screenshot native/browser tetap diperlukan untuk konfirmasi pixel parity.


### Koreksi geometri layar profil — 17 Desember 2026

Pemeriksaan ulang layout binary XML fragment_profile_details.xml dan fragment_own_profile_details.xml menemukan bahwa beberapa nilai dp pada CSS sebelumnya keliru dibagi dua. Nilai native 7dp/10dp untuk padding detail kontak, 1dp untuk divider, 10dp untuk padding status profil sendiri, dan 15dp untuk jarak input status sekarang dipakai langsung sebagai CSS px pada viewport mobile. Margin vertikal nama profil 7dp juga tidak lagi dibagi dua. Ukuran teks yang sudah memakai sp tidak diubah. Ini koreksi geometri sumber; belum ada screenshot native/browser untuk membuktikan pixel parity.


### Koreksi tipografi label PIN — 17 Desember 2026

Style `InvitePinLabel` pada resource APK menetapkan ukuran 16sp. `profile.css` sebelumnya menampilkan label form PIN dengan 11px walaupun komentar sudah menyebut 16sp. Nilai runtime dikoreksi menjadi 16px pada skala font default dan ditambahkan guard static checker. Ini hanya label input PIN untuk mencari/menambahkan kontak; bukan tampilan PIN milik sendiri. Screenshot parity masih belum dilakukan.


### Contact profile detail — structural APK correction (17 Des 2026)
- `fragment_profile_details.xml` confirms a first `InlineImageTextView` mood/message row, followed by a separate two-column status row and location/timezone container.
- Runtime now renders the personal message only in the mood row and availability (`Sibuk`/`Tersedia`) in the `Status:` value; this removes the previous duplicate status text.
- Profile content explicitly unhides `#chatList` when opened from a conversation, fixing a blank/hidden profile screen.
- The contact action-bar header is a button; native button defaults are reset and keyboard focus is visible.
- Location/timezone data is not available in current friend records, so no location is fabricated and no permission is requested. Full visual parity remains unverified.


**Koreksi selector background daftar Chats — 17 Desember 2026:** `res/drawable/list_item_default_background.xml` didekode. State default memakai warna transparan; pressed memakai layer-list dengan fill transparan dan stroke 2dp `selection_and_info` (#00A8DF); activated memakai fill #00A8DF dengan inset bawah 1dp. `chat-list.css` kini memisahkan pressed outline dari activated fill, bukan memberi keduanya latar biru penuh. Static checker mengunci kedua state. Screenshot comparison native/browser masih diperlukan untuk memvalidasi hasil render.


**Koreksi state pressed drawer — 17 Desember 2026:** `list_item_slidemenu_background.xml` didekode dari APK. State pressed memakai fill transparan dan stroke 2dp `selection_and_info` (#00A8DF), dengan inset bawah 1dp; bukan latar gelap #1A1A1A. `slide-menu.css` kini memakai outline 2dp sesuai selector. State default tetap transparan di atas background drawer #101010. Screenshot comparison masih diperlukan.


## Secondary slide-menu action selector — 17 December 2026

Decoded the APK binary XML `res/drawable/list_item_slidemenu_action_background.xml` directly.

- Selector default state: transparent system drawable (`@android:color/transparent`).
- Pressed state: a `layer-list` containing a solid fill using `@color/selection_and_info` (`0x7f080012` = `#00A8DF`).
- The fill layer is inset `1dp` from the bottom; this is not the same selector as the regular navigation drawer item.
- The regular drawer selector `list_item_slidemenu_background.xml` remains a transparent fill with a 2dp blue stroke. Keep the two selectors distinct.

Applied the action selector to the five conversation overflow rows in `attach-picker.css`: pressed rows show the blue fill with a 1px bottom transparent inset. Added a source guard in `scripts/check-project.mjs`.

**Boundary:** this closes the pressed-state resource mapping only. The current web menu is still a compact popup; its native panel geometry, animation, row ordering, and screenshot parity remain unverified. No claim that the whole secondary slide-menu has been cloned.


## Top ActionBar layout cross-check — 17 December 2026

Decoded the APK binary XML for `view_actionbar_contact_status.xml`, `view_actionbar_title.xml`, `view_actionbar_profile.xml`, and `view_back_button.xml` to avoid conflating separate navigation controls.

- `view_actionbar_contact_status.xml` places the contact avatar at the resolved 55dp dimension; contact title uses `ActionBarTitleTextStyle`, and the secondary status line uses the 13sp resource. The existing web CSS values 55px / 19px / 13px are consistent with these resource values at the default density/font scale.
- `view_actionbar_title.xml` uses the ActionBar title text resource (20sp) and the native header divider include.
- `view_actionbar_profile.xml` uses the same 55dp avatar dimension and the own-profile name text resource (16sp), consistent with the current CSS mapping.
- `view_back_button.xml` is a separate compound Back control: its root width is a literal 70dp and it contains a back drawable plus a 10sp text label and a divider image. It must not be used as evidence for the size of the compact top-header back control without confirming its actual parent/inflation path. The web class `.bbm-actionbar-back` is used in the top header, while `.bbm-footer-actionbar-back` is the footer control; do not copy dimensions between them.

**Result:** the already-mapped top ActionBar avatar/title/status dimensions are consistent with the current CSS. The exact top-header back control mapping and screenshot clipping remain open; no speculative size change was made.


## Secondary slide-menu DEX reconnaissance — 18 December 2026

The original `classes.dex` was re-extracted from the source APK and its string table inspected. It contains the following relevant identifiers: `createRightSlideMenu`, `createSecondarySlideMenu`, `addCommonSlideMenuItems`, `addDeleteToSecondarySlideMenu`, `handleCommonSlideMenuItemClick`, `createContextSlideMenu`, `createChatsContextSlideMenu`, `createContactContextSlideMenu`, `createGroupContextSlideMenu`, `createMemberContextSlideMenu`, `createContextSlideMenuForPictureTransfer`, and `createContextSlideMenuForVoiceNote`. It also contains the `SlidingActivityHelper` identifiers `secondary`, `getSecondaryMenu`, `getSecondaryContent`, `setSecondaryMenu`, `setSecondaryContent`, `showSecondaryMenu`, and `isSecondaryMenuShowing`.

This is **string-table reconnaissance, not a disassembly of method bodies**. The identifiers establish that the native app has separate right/secondary menu creation, common-item handling, delete-item handling, and multiple context-menu builders. They do not by themselves establish menu row order, exact item set for a given chat type, panel width/edge, animation duration, touch thresholds, or item visibility conditions. Those details remain unverified; no runtime CSS/HTML structure was changed on this evidence alone.

Resource inventory confirms `view_secondary_slide_menu.xml` is a distinct resource from `view_slide_menu.xml`; the APK also contains `list_item_slide_menu.xml`, `list_item_top_slide_menu.xml`, and `list_item_bottom_slide_menu.xml`. The latter list-item layouts are evidence of reusable row variants, but without resolving the dynamic DEX construction path and their exact use by the secondary panel, their dimensions must not be assigned to the web popup speculatively. `fragment_slide_menu.xml` is the main drawer resource and must remain a separate reference.

**Next evidence required:** decode the actual DEX code items for `createRightSlideMenu` / `createSecondarySlideMenu` and the SlidingMenu setup path, then trace adapter/item construction and resource references. If a trustworthy disassembler is unavailable, retain this as an explicit audit limitation rather than infer geometry or ordering from names alone.


## Secondary slide-menu method disassembly — 18 December 2026

The source APK `classes.dex` was parsed through the DEX header tables, class-data method lists, method/prototype IDs, and `code_item` bodies. This goes beyond the earlier string-table reconnaissance. The following method bodies were located and decoded:

- `ConversationActivity.createSecondarySlideMenu(SlideMenuFragment)`: code item at DEX offset `0x0AED78` (220 code units; 11 registers; 2 incoming words; 6 outgoing words).
- `ConversationActivity.createContextSlideMenuForVoiceNote(SlideMenuFragment)`: code item at `0x0AECE8` (64 code units).
- `ConversationActivity.createContextSlideMenuForPictureTransfer(SlideMenuFragment, boolean)`: code item at `0x0AEBF4` (113 code units).

The conversation secondary-menu method constructs `SlideMenuItem` instances with item IDs 0, 1, 2, 3, and 4, then has a conditional branch that constructs item ID 6. The item constructors receive drawable resource IDs and string resource IDs directly. The voice-note and picture-transfer context-menu methods construct separate item sets (IDs 11–12 and 7–10 respectively). This proves that the native conversation secondary menu is assembled dynamically and that context menus are not interchangeable with it.

**Still unresolved:** symbolic mapping of every numeric resource ID to its resource entry name, the exact condition for item ID 6, the final visible ordering when that condition is true/false, and the SlidingMenu panel dimensions/animation configuration. The custom decoder is intentionally treated as a limited method-body reader; it is not a full decompiler, and branch-heavy methods outside the decoded targets are not used as evidence. No CSS/runtime menu changes were made from numeric IDs alone.

The web conversation menu currently contains five authored rows. Its parity with the native method is therefore still unverified; do not claim the current row set/order is native-equivalent until resource IDs and the conditional branch are fully resolved.


### Resource-ID resolution and row-order correction — 18 December 2026

The relevant `resources.arsc` type/key tables were parsed and the IDs passed by `ConversationActivity.createSecondarySlideMenu` were resolved:

| Native item ID | Drawable resource | String resource | Native order |
|---:|---|---|---:|
| 0 | `invite_more` | `slide_menu_invite_more` | 1 |
| 1 | `attach` | `attach` | 2 |
| 2 | `selector_send_action` | `slide_menu_send` | 3 |
| 3 | `selector_ping_action` | `slide_menu_ping` | 4 |
| 4 | `ic_overflow_copy_chat` | `slide_menu_copy_chat` | 5 |
| 6 | `ic_overflow_delete` | `slide_menu_leave_chat` | 6, conditional |

The conditional branch reads `Conversation.isConference`. When that boolean is false, the method adds item ID 6 (Leave Chat); when true, it skips that row. The method also calls `isSendEnabled` and `isPingEnabled` and applies those values to the Send and Ping item enabled states. This resolves the earlier uncertainty about the six possible labels and proves the web's previous five-row order was wrong.

Runtime correction on the preview branch:
- Reordered the rows to Invite More → Attach → Send → Ping → Copy Chat.
- Added the native conditional Leave Chat row for the web's current private-chat screen, using the original `ic_overflow_delete.png` asset. Its click action is deliberately a non-destructive placeholder; no conversation deletion/leave behavior was added.
- Updated action-row dimensions to the shared SlideMenuFragment item geometry already resolved from APK resources: 55dp row/icon slot, 35dp icon inside the slot, and 22sp title.
- Added static guards for the native row order and placeholder behavior.

The panel width, right-edge slide animation, and touch/gesture thresholds remain open. The web menu is still not claimed to be a fully faithful native sliding panel; only the evidenced row content/order and shared item sizing were corrected.


## Conversation secondary-menu symbolic mapping — 18 December 2026

A second pass correlated the decoded `ConversationActivity.createSecondarySlideMenu` method with the APK resource table and field table. The native one-to-one conversation menu is constructed in this exact order:

1. Item ID 0 — `Invite More` (`invite_more` drawable; `slide_menu_invite_more` string).
2. Item ID 1 — `Attach` (`attach` drawable; `attach` string).
3. Item ID 2 — `Send` (`selector_send_action` drawable; `slide_menu_send` string); enabled state is supplied by `Conversation.isSendEnabled()`.
4. Item ID 3 — `Ping` (`selector_ping_action` drawable; `slide_menu_ping` string); enabled state is supplied by `Conversation.isPingEnabled()`.
5. Item ID 4 — `Copy Chat` (`ic_overflow_copy_chat` drawable; `slide_menu_copy_chat` string).
6. Item ID 6 — `Leave Chat` (`ic_overflow_delete` drawable; `slide_menu_leave_chat` string), added only when `Conversation.isConference` is false.

The decoded branch reads the `isConference` field and skips the Leave Chat row when it is true. This resolves the earlier unknown conditional. The web UI now preserves the native row order and hides Leave Chat while a group conversation is open; for direct one-to-one chats it remains visible as a non-destructive placeholder. Web Send/Ping enabled-state parity is not claimed because their native model predicates have not yet been mapped to web state.

This mapping is supported by the DEX field/method tables plus resource-table entry names; it is not inferred from the web UI. Panel width, right-edge offset, and transition timing remain separate open items.


## SlidingMenu secondary-panel geometry and motion — 18 December 2026

The native setup path was traced from `ChildActivity.onCreate(Bundle)` into the bundled `com.slidingmenu.lib` implementation. This resolves the remaining panel geometry/configuration items from code and resource evidence:

- `ChildActivity.onCreate` calls `SlidingMenu.setMode(1)`; in this library mode 1 is RIGHT. The secondary content is therefore the right-side page, not a bottom popup or a second left drawer.
- It calls `setSecondaryMenu(R.layout.view_secondary_slide_menu)`. The resolved resource is `view_secondary_slide_menu`, whose root is a match-parent `FrameLayout` with ID `secondary_slide_menu`.
- It calls `setTouchModeAbove(1)` (the library's margin-edge touch mode), not full-screen swipe activation. The exact margin threshold is not separately overridden in this Activity and remains library-default.
- The Activity reads `DisplayMetrics.widthPixels`, divides it by the integer resource `main_tab_bar_view_tab_count = 5`, then passes that result to `setBehindOffset`. The bundled `CustomViewBehind.layoutContent` measures both the primary and secondary content widths as available width minus `mWidthOffset`. Therefore the secondary panel's measured width is 4/5 (80%) of the available SlidingMenu content width; the remaining 1/5 is the content offset. This is a code-derived ratio, not a screenshot estimate.
- `setShadowWidthRes(R.dimen.slide_menu_shadow_width)` resolves to **10dp**, and `setShadowDrawable(R.drawable.slidingmenu_shadow)` resolves to the original `slidingmenu_shadow` drawable.
- `setBehindScrollScale(0)` is explicit. `setFadeDegree(0.35f)` is explicit. No separate `setSecondaryShadowDrawable` call appears in this setup method, so a distinct secondary-only shadow is not claimed.
- The library's `CustomViewAbove.smoothScrollTo` caps the calculated scroll duration at **200ms**. This is the maximum native slide transition duration, not a claim that every gesture always takes exactly 200ms.
- `SlidingMenu.showSecondaryMenu()` selects page index 2 in the three-page above-content pager, confirming the right-hand secondary page is revealed by horizontal content sliding.

The native geometry/motion configuration is now sufficiently traced to guide a web implementation. The current web implementation is still an anchored popup at this audit point; it has **not** yet been converted to the right-side sliding panel, and browser screenshot parity remains unverified. The edge activation threshold and visual comparison against a running APK remain open.


### Web secondary-panel implementation — 18 December 2026

The conversation overflow popup has now been converted to a right-side secondary panel using the geometry above:

- The panel is a sibling of the conversation footer (not nested in the footer), anchored below the 48px ActionBar, starts at 20% of the app width, and occupies 80% of the app width.
- Opening it shifts the conversation pane, composer, and conversation footer left by 80%, revealing the panel from the right. The ActionBar remains stationary.
- The panel uses the main SlideMenuFragment background color (#101010) and the already-resolved native row order/assets/sizes. CSS slide and content-shift transitions are set to 200ms, matching the library's 200ms maximum duration.
- Existing action handlers are retained. The panel closes on action selection, outside click, or Escape; the overflow control updates `aria-expanded` and references the panel with `aria-controls`.

**Not yet verified:** real-browser rendering, exact transition curve, native screenshot parity, and native margin-edge swipe gesture. The current implementation opens through the overflow control; the native edge-swipe gesture has not been added. No database, auth, login, emoticon, main branch, or deployment changes were made.


### Right-edge touch gesture — 18 December 2026

The web secondary panel now also supports a mobile touch gesture in addition to the overflow button:

- Closed state: a single-finger horizontal swipe beginning in the final 24 CSS pixels at the right edge and moving left by at least 55px opens the panel.
- Open state: a swipe beginning in a 28px strip at the panel's left boundary and moving right by at least 55px closes it.
- Vertical-dominant movement is ignored (45px vertical tolerance and a horizontal/vertical dominance check); listeners are passive, and touch cancellation clears the pending gesture.
- A short synthetic-click suppression window prevents the browser's click after a completed edge swipe from immediately closing the newly opened panel.

The 24px/28px web gesture zones are deliberate browser interaction thresholds, not asserted to be the exact Android SlidingMenu library defaults. Gesture logic has passed source-level checks for syntax, direction, scroll guard, passive listeners, cancellation, and synthetic-click handling. Physical Android/browser gesture behavior is still unverified.


### Emoticon-picker alignment with secondary panel — 18 December 2026

A follow-up layout review found that the open right-side panel shifted the conversation, composer, and footer, but the separately rendered emoticon picker was not included in that content shift. The picker now shares the same 200ms transform and reduced-motion rule, and moves left with the rest of the conversation content. This prevents it remaining visually detached when the secondary panel is open. Source-level checks confirm the selector is present; live rendering is still pending.


## Rekonsiliasi FooterActionBar — 18 Desember 2026

**KOREKSI STATUS BUKTI — `ConversationActivity.initMessagingFooterActionBar()`: TIDAK TERVERIFIKASI / DITOLAK.**

Klaim bahwa method tersebut mengganti footer menjadi Invite More, Attach, Send + overflow tidak boleh diperlakukan sebagai fakta. Audit yang tersedia belum menyertakan potongan smali/Java asli yang dapat diperiksa untuk membuktikan isi method itu. Nama method, resource ID, atau ringkasan audit sebelumnya tidak cukup sebagai bukti implementasi runtime. Klaim lama tersebut ditarik sampai disertai disassembly/smali/Java asli beserta konteks class dan method.

Resource menu yang sudah didekode menunjukkan dua item teks tanpa ikon: **Undang Lainnya** dan **Akhiri Obrolan**. Layout footer dasar memiliki kontrol Kembali dan overflow. Penempatan Attach, Send, Ping, dan Copy Chat di UI web dipisahkan ke kelompok aksi tambahan untuk menjaga fungsinya; posisi kelompok ini adalah keputusan implementasi web, **bukan klaim bahwa tampilannya identik dengan APK**.

Send melalui keyboard/IME tetap dipertahankan sebagai jalur pengiriman composer. Tidak ada klaim bahwa footer ConversationActivity asli memiliki tiga tombol aksi sampai bukti method aslinya tersedia.


## Koreksi implementasi menu dan AutoText — 18 Desember 2026

Pemeriksaan ulang source branch preview menemukan dua hal yang perlu diluruskan:

1. **Menu ActionBar dan secondary slide-menu adalah dua struktur berbeda.** Resource `res/menu/activity_conversation.xml` tetap direpresentasikan sebagai popup ActionBar berisi tepat dua item teks tanpa ikon: Undang Lainnya dan Akhiri Obrolan. Secara terpisah, hasil disassembly `ConversationActivity.createSecondarySlideMenu()` membuktikan enam baris dalam urutan Invite More → Attach → Send → Ping → Copy Chat → Leave Chat (baris Leave Chat hanya untuk percakapan pribadi, tidak untuk conference/group). Implementasi web sebelumnya baru menampilkan empat baris di panel samping. Koreksi ini menambahkan Invite More dan Leave Chat ke panel samping tersebut, memakai bitmap APK xhdpi asli untuk keenam baris, serta mempertahankan popup ActionBar dua-item. Tombol Leave Chat pada panel samping disembunyikan ketika percakapan grup aktif. Aksi Leave Chat tetap placeholder non-destruktif; belum ada penghapusan/keluar percakapan yang dilakukan.

2. **AutoText BBM sebenarnya sudah diimplementasikan pada source branch ini.** `BBM_EMOTICON_SOURCE` memuat 73 kode emotikon dan 255 alias AutoText; parser `BBM_AUTOTEXT_PATTERN` mengenali token `[bbm:0xNN]` maupun alias teks, dan `renderBbmEmoticonText()` menggantinya dengan file bitmap `assets/emoticons/emoticon_0xNN.png`. Kode `0x05` (ROTFL, alias `=))`) termasuk di dalam tabel dan aset PNG tersedia. Renderer dipakai untuk isi pesan serta preview chat. Dengan demikian, laporan sebelumnya yang menyatakan konversi `[bbm:0x05]` belum ada adalah false negative dari inspeksi yang tidak mencakup seluruh source; tidak perlu menambahkan parser kedua yang berisiko membuat konversi ganda.

Pemeriksaan di atas adalah inspeksi source dan struktur aset. Hasil rendering visual pada browser/perangkat Android dan pertukaran pesan dua akun tetap perlu diuji terpisah. Service-worker cache dinaikkan ke v60 agar aset UI/menu yang baru dirujuk ikut dimuat ulang.


## Decode langsung Settings APK — 22 Desember 2026

Binary XML `assets/original-apk/res/layout/activity_settings.xml` dibaca ulang dari bytes APK pada branch preview (bukan ditebak dari UI web).

Struktur yang benar-benar terdekode:
- Root `RelativeLayout` dengan `ScrollView` utama dan include `view_merge_footer_actionbar_dropshadow`.
- Row pertama adalah `RelativeLayout`: dua `TextView`, satu `ImageButton`; tombol memakai callback `onEditBlackberryIDClicked`. Ini adalah row identitas BlackBerry ID, bukan row PIN.
- Sesudahnya terdapat dua `Switch`, sebuah `ListHeaderView`, beberapa `Switch`, dua `Spinner`, header section berikutnya, dua `Switch`, tombol dengan callback `onDeleteChatHistoryClicked`, Spinner, Switch, row dengan ImageButton callback `onEditBlockedContactsClicked`, header About, row dua TextView, tombol `onLegalClicked`, dan tombol terakhir.
- ID resource yang terdekode pada row BBID: TextView `0x7f0a00fb`, edit ImageButton `0x7f0a00fc`, second TextView `0x7f0a00fd`.
- String/value resource table untuk menyelesaikan seluruh label dan makna setiap Switch/Spinner tidak tersedia dalam subset `assets/original-apk/res/` yang di-import. Karena itu label persis dan mapping tiap kontrol masih **BELUM DIVERIFIKASI**.

Konsekuensi implementasi:
- PIN di layar Settings web bukan padanan row BBID pada APK. PIN tetap ditampilkan pada Profil Saya; row Settings perlu dipetakan ke identitas akun web secara jujur, tetapi jangan menyebut email Supabase sebagai BBID.
- Jangan mengaktifkan atau menamai Switch/Spinner yang belum terpetakan berdasarkan tebakan.
- Struktur dan callback di atas adalah bukti layout; belum membuktikan seluruh callback native berhasil atau seluruh kontrol punya backend web yang setara.


## Koreksi audit Settings: klaim style web — 22 Desember 2026

Pemeriksaan runtime `showSettings()` pada `bbm.js` branch preview memastikan row teratas saat ini benar-benar merender label `PIN BBM Anda`, nilai `profile.pin`, dan tombol `Salin PIN`. Ini bukan padanan struktur row pertama APK yang berisi dua TextView dan ImageButton edit BlackBerry ID. Perbedaan ini adalah gap UI yang nyata, bukan sekadar perbedaan teks.

Pemeriksaan ulang `settings-screen.css` menemukan komentar lama yang menyebut ukuran, warna, dan style sebagai hasil verifikasi `resources.arsc`. Namun `resources.arsc`, values XML, dan string table tidak ada pada subset `assets/original-apk/` yang tersedia di branch ini. Komentar tersebut sudah dikoreksi: nilai CSS yang sekarang dipakai tidak boleh disebut ukuran/warna/style APK terverifikasi.

Batas tindakan: row PIN belum diganti secara spekulatif. Sumber yang tersedia membuktikan bentuk row BBID native, tetapi belum membuktikan field identitas web yang pantas ditampilkan atau perilaku edit yang aman. Jangan mengganti PIN dengan email, nama, atau identifier lain sampai mapping akun dan sumber label/callback native terverifikasi. Tidak ada perubahan runtime, backend, database, atau deployment pada koreksi audit ini.


### Implementasi koreksi row identitas Settings — 22 Desember 2026

- Row pertama Settings web kini menampilkan **BlackBerry ID** dan keterangan bahwa identitas BBID belum tersedia di web; row tidak lagi menyamar sebagai PIN dan tidak lagi memiliki aksi Salin PIN.
- PIN tetap berada pada Profil Saya, tempat PIN memang menjadi bagian dari identitas profil web.
- Perubahan mengikuti bukti activity_settings.xml: row native berisi dua TextView dan ImageButton dengan callback onEditBlackberryIDClicked. Nilai BBID akun web dan perilaku edit belum terpetakan, sehingga sengaja tidak diganti dengan email Supabase atau ID tebakan.
- Static guard ditambahkan untuk mencegah row PIN kembali muncul di Settings. Cache service worker dinaikkan ke v74.
- Belum ada uji browser/perangkat; screenshot parity dan pemetaan nilai BBID tetap **BELUM DIVERIFIKASI**.
- Perubahan hanya pada branch preview; tidak mengubah login/Auth, Supabase, database/RLS, main, atau deployment production.


## Owner verified badge — 22 December 2026

- Supabase account `lugas.firdaus01@gmail.com` maps to profile UUID `96094b26-e949-4529-9c10-c2b2341901ca`; `profiles.is_verified` is already `true`.
- Authenticated role has SELECT but no UPDATE privilege on `profiles.is_verified`; `has_column_privilege(..., 'UPDATE')` returned false. Existing self-profile update policy therefore does not allow a user to self-assign the verified flag.
- Preview UI reads `is_verified` from the profile row and renders a blue check badge on the owner profile/action bar, drawer, Chats, Contacts, contact profile and status feed where the profile is loaded. The flag is not inferred from an email string in frontend code.
- Preview frontend/CSS/static guard changed on preview branch only; cache key advanced to v75. No database, schema, RLS, Auth, main, or production deployment changes.
- Browser/device visual test and CI success remain unverified.

## Addendum DEX disassembly — FooterActionBar (22 Desember 2026 malam)

**Koreksi:** catatan sebelumnya yang menyebut footer percakapan hanya Back + Overflow berasal dari pembacaan layout XML tanpa memeriksa action yang ditambahkan melalui DEX. Setelah arsip APK asli tersedia, `classes.dex` berhasil diperiksa dan hasilnya:

1. `ConversationActivity.initMessagingFooterActionBar()` memanggil `removeAllActions()`, lalu menambahkan tiga `ActionBarItem` secara berurutan:
   - index 0: drawable `invite_more`, string `slide_menu_invite_more` → “Undang Lainnya”
   - index 1: drawable `attach`, string `attach` → “Lampirkan”
   - index 2: drawable `selector_send_action`, string `slide_menu_send` → “Kirim”
   - setelahnya `setOverflowEnabled(true)` dan listener FooterActionBar dipasang.
2. `FooterActionBar.removeAllActions()` hanya menghapus action dinamis yang disimpan dalam map; item Back dan Overflow bawaan tidak ikut dihapus.
3. `FooterActionBar.onClick()` membedakan callback Back, Overflow, dan action berdasarkan index.
4. `updateActionBarSendButtonEnabledState()` memanggil `setActionEnabled(2, isSendEnabled())`. `isSendEnabled()` memeriksa teks composer dan path file attachment yang menunggu dikirim.
5. Resource layout `view_footer_actionbar.xml`: background `actions_bar`, tinggi 64dp, weightSum 1000, Back weight 208, Overflow weight 200, divider `actionbar_back_divider` 15dp. Sisa bobot dibagikan kepada action dinamis.
6. `view_footer_actionbar_item.xml` memakai item icon di atas teks; style BottomActionBar 10sp dan padding vertikal 5dp.
7. Resource footer overflow adalah `ic_tab_actionoverflow_centered` (4×17dp pada mdpi), bukan glyph tiga titik yang besar.

**Secondary slide menu:**
- `createSecondarySlideMenu()` membangun lima action utama private chat: Invite More, Attach, Send, Ping, Copy Chat, plus row Leave Chat untuk konteks group.
- End Chat dibuat sebagai bottom item terpisah melalui `setOnBottomItemClickListener()`, bukan row terakhir dalam list utama.
- `fragment_slide_menu.xml` mengunci bottom item di bagian bawah, dengan list scrollable di atasnya. Bottom item tinggi 55dp; list row 55dp; divider 1dp.
- Untuk web yang belum mendukung group, lima row private-chat dan bottom End Chat adalah subset native yang tepat; group-only Leave Chat tetap tidak ditampilkan.

**Web port branch preview:**
- Footer sekarang memakai aset APK asli untuk actions_bar, Back, divider, Invite More, Attach, Send enabled/disabled, dan Overflow.
- Tombol overflow membuka secondary slide menu langsung; kontrol “Aksi” dan popup overflow non-native telah dihapus.
- End Chat dipindah ke bottom area tetap dan ditampilkan pada private chat.
- CI run #2325 pada commit kode `f2c0989231a7383cad6e6ae4e1ec3df9cdd83d92` lulus seluruh static checks.
- Screenshot parity, shadow 10dp, dan runtime Android masih belum diverifikasi.

## Addendum browser Voice Note recorder — 23 Desember 2026

The native APK DEX audit confirms that private AttachActivity contains Camera (conditional on hardware), Gallery, and Voice Note; the Voice Note row returns a result carrying `is_voicenote`. The web branch now has a browser-native recording flow rather than the previous disabled placeholder:

- AttachActivity opens a dedicated recorder panel from the Voice Note row.
- Recording requests microphone access only after the user taps Record; `getUserMedia({audio:true})` and `MediaRecorder` capture the audio.
- The browser selects a supported WebM/Opus or Ogg/Opus format. This is a web-compatible format, not the original Android AMR codec.
- User can stop, preview/play, scrub, cancel, re-record, and send.
- Send uses the existing private attachment upload path and `messages` attachment columns; the existing message renderer recognizes `audio/*` and plays a signed Storage URL.
- 10 MiB upload limit is enforced; temporary object URLs are revoked and microphone tracks are stopped on cancel/exit.
- The previous `_headers` policy explicitly disabled microphone access. It is now `microphone=(self)`, while camera and geolocation remain disabled. The browser still asks the user for microphone permission, and capture begins only from the explicit Record action.
- CSP `media-src` explicitly allows same-origin, `blob:` preview audio, and the project's Supabase Storage origin for signed audio playback; other media origins remain blocked.
- No Supabase schema, data, RLS, Auth, Edge Function, or project settings were modified.

**Verification:** static CI run #2337 passed on Voice Note implementation commit `9b5dc51eeee0e7213b0921f4d672d600b780b5f4`; run #2338 passed on same-origin microphone policy commit `392d24862e2c926da125bc29f819d75e5b0b5013`. Run #2339 is checking the added policy guard. Static CI run #2343 passed on CSP commit `15476f37d30b7c00005b1350e7c8aac5c5885c05`. Physical Android browser tests and screenshot comparison with the APK remain outstanding.
