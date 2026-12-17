# Audit Teknis — APK Asli vs BBM Nostalgia Web

Tanggal pencatatan: 2026-12-17
Branch audit: `preview/bbm-original-ui-fixes`

## Metode dan batas bukti

Temuan APK berikut berasal dari decode langsung `resources.arsc` dan layout XML (AXML) menggunakan androguard. `classes.dex` tidak didekompilasi karena diblokir oleh sistem keamanan platform Claude. Karena itu, audit ini hanya menganggap struktur XML, resource, dan perilaku web yang dapat diperiksa sebagai bukti. Logic Java yang tidak tersedia tidak boleh ditebak.

## Temuan struktur APK yang dilaporkan terverifikasi

| Komponen | Bukti APK | Status bukti |
|---|---|---|
| Composer pesan | `activity_conversation.xml` berisi `ChatEditText` dengan hint asli "Masukkan pesan" dan satu `ImageButton` untuk emoticon. Tidak ada tombol Send terpisah pada composer. | VERIFIED |
| Tombol di samping EditText | `selector_emoticon_button` adalah toggle emoticon picker. | VERIFIED |
| Pengiriman pesan | Input menggunakan `IME_ACTION_SEND`; pesan dikirim dari tombol Kirim/Enter pada keyboard. | VERIFIED secara struktur; detail handler Java tidak tersedia |
| Attachment activity | `activity_attach.xml` memakai `ListView` dan `list_item_attach.xml`; halaman attachment adalah Activity terpisah. | VERIFIED |
| Baris attachment | Layout item berisi ikon dan label, teks 17sp pada layout dasar yang diperiksa. | VERIFIED |
| Footer action bar | Footer generik dipakai oleh Conversation dan Attach; tombol kiri bertuliskan "Kembali" dan ada overflow. Footer bukan tombol Attach khusus. | VERIFIED |
| Emoticon picker | `com.bbm.ui.EmoticonPicker` memiliki default `visibility="gone"`; perilaku toggle Java tidak terverifikasi. | VERIFIED struktur |
| Preview attachment | Struktur row preview berisi progress bar, ikon file, nama file, ukuran, dan tombol batal sebelum pengiriman. | VERIFIED struktur |
| Ping resources | APK memiliki `ic_item_message_ping.png`, `ic_overflow_ping.png`, `ic_overflow_ping_disabled.png`, dan `selector_ping_action.xml`. | VERIFIED keberadaan resource |
| Suara | APK memiliki `beep.ogg` (sekitar 0,2 detik) dan `notification_bbm.wav` (sekitar 2,0 detik). | VERIFIED keberadaan resource |

## Pencocokan dengan implementasi web pada HEAD sebelum task ini

HEAD yang diperiksa: `18d9fa137da86b16fdbb48f4485eb116eaf6e2ae`.

| Komponen | Temuan web | Hasil pencocokan |
|---|---|---|
| Composer input | `#messageInput` adalah contenteditable; `#emojiToggle` adalah tombol emoticon. | Struktur composer dasar sesuai |
| Send pada layar | `#sendBtn` berada di `#conversationFooter` dan memiliki click handler `sendMsg()`. | MISMATCH terhadap keputusan replikasi owner |
| Enter untuk kirim | Listener `keydown` pada `#messageInput` sudah mengirim saat Enter tanpa Shift; Shift+Enter dibiarkan menjadi newline. | Sudah ada; perlu dipertahankan dan diuji setelah tombol layar dihapus |
| Pengiriman pesan | `sendMsg()` dan `sendGroupMsg()` masih merujuk `#sendBtn` untuk status disabled. | Harus dirapikan agar tidak bergantung pada tombol yang dihapus |
| Attachment selection | `handleAttachmentSelection()` langsung memanggil `uploadAttachment()` setelah file dipilih. | MISMATCH: belum ada tahap preview sebelum upload |
| Attachment upload | Upload Storage berjalan lewat Supabase client lalu insert metadata ke `messages`; batas ukuran web 10 MB. | Implementasi web teramati; kesetaraan dengan Java APK tidak diketahui |
| Attachment menu | Web membuka daftar attachment terpisah dan menampilkan enam pilihan. | Activity/list web ada; navigasi, isi, urutan, dan kondisi daftar native tidak dapat dipastikan hanya dari bukti XML yang tersedia |
| Footer / navigasi Attachment | Web membuka Attachment melalui tombol `#openAttachmentActivity` pada footer. | UNVERIFIED terhadap jalur navigasi native |
| Ping / emoticon behavior | Web memiliki implementasi sendiri. | UNVERIFIED terhadap logic Java native |

## MISMATCH yang disetujui owner

### Task A — Hapus tombol Send di layar

Keputusan final owner:
- Hapus elemen `#sendBtn` dari `#conversationFooter`.
- Hapus click handler tombol tersebut.
- Pengiriman pesan dilakukan melalui Enter / tombol Kirim keyboard.
- Pertahankan Shift+Enter sebagai newline pada contenteditable.
- Pertahankan pengiriman untuk chat pribadi dan grup melalui listener keyboard yang sudah ada.
- Hilangkan seluruh ketergantungan `sendMsg()` dan `sendGroupMsg()` terhadap elemen `#sendBtn`.
- Jangan mengubah login, emoticon/picker, Groups placeholder, atau backend/schema.

### Task B — Tambahkan preview attachment sebelum upload

Keputusan final owner:
- Setelah file dipilih, tampilkan preview row terlebih dahulu sebelum proses upload.
- Row menampilkan progress bar, ikon file, nama file, ukuran file, dan tombol batal.
- Tombol batal harus benar-benar membatalkan upload yang sedang berjalan atau membuang file sebelum upload dimulai; tidak boleh hanya menyembunyikan UI sementara upload tetap berjalan.
- Pesan attachment baru dibuat setelah upload berhasil.
- Jika penyimpanan file berhasil tetapi insert metadata gagal, lakukan cleanup file seperti alur saat ini.
- Pertahankan batas ukuran web 10 MB kecuali owner menyetujui perubahan terpisah.
- Tidak ada perubahan database, schema, RLS, atau bucket configuration.

## Hal yang tetap UNVERIFIED (jangan diubah menjadi klaim mismatch)

- Logic Java untuk kapan dan bagaimana Ping dipicu, termasuk rate limit.
- Logic upload attachment native.
- Jalur navigasi native untuk membuka AttachActivity (termasuk apakah dipicu dari overflow/secondary menu).
- Daftar, label, urutan, dan kondisi enam pilihan AttachActivity native; keberadaan drawable saja tidak membuktikan sebuah row dipakai.
- Logic Java untuk toggle emoticon picker.
- Detail state dan urutan FooterActionBar di setiap kondisi.
- Kesetaraan suara web dengan suara native.

## Batas perubahan

- Semua perubahan hanya pada branch `preview/bbm-original-ui-fixes`; jangan sentuh `main`.
- Commit terpisah untuk Task A dan Task B.
- Dokumentasi dicatat sebelum implementasi.
- Tidak ada deployment tanpa izin eksplisit.
- Tidak ada perubahan Supabase schema/RLS, login, emoticon/picker, atau fungsi Groups.
- Jangan menyatakan task selesai tanpa pengujian dan screenshot bukti dari browser.
