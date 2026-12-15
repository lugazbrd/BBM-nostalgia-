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
