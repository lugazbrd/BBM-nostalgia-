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
