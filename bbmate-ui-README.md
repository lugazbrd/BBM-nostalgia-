> **LEGACY — CATATAN PAKET UI LAMA. JANGAN DIJADIKAN STATUS RUNTIME TERKINI.**  
> File ini memuat catatan versi lama, beberapa placeholder, dan koreksi historis yang dapat bertentangan dengan kondisi branch saat ini. Gunakan hanya untuk menelusuri asal-usul komponen; verifikasi ulang setiap klaim ke APK dan branch aktif. Jangan mengikuti rekomendasi fitur grup atau klaim bahwa semua aset/layar sudah final. Aturan aktif: `PROJECT_SOURCE_OF_TRUTH.md`.

# BBM Nostalgia (dulu "BBMate") — UI components extracted from BBM APK (v19)

**KOREKSI v18:** background action bar ternyata ADA asetnya
(`actionbar_background.png`, gradasi biru), sebelumnya dipakai hitam
(approximation, salah) — sudah diganti. Search bar background (custom
View `SearchEditText`) dikonfirmasi ulang memang pakai resource SISTEM
Android (`@android:...`), bukan resource com.bbm — jadi memang tidak
bisa diverifikasi lebih jauh, bukan kelalaian. Broadcast chip masih
belum ada layout statis real di APK (tetap approximation).

Paket ini sekarang berisi 22 komponen + 4 full-screen mockup gabungan
(lihat daftar lengkap di bawah). Arahan terbaru dari pemilik proyek:
**fitur utama (chat, kontak, profil/status, ping, emoticon, PIN) harus
lengkap sebagai tampilan utuh; fitur lain boleh placeholder dulu.**
File `screen-*.html` adalah hasil dari arahan itu.
Judul "v1" di awal dokumen ini dipertahankan apa adanya sebagai riwayat —
lihat tiap bagian "Komponen #N" untuk status terbaru per elemen.

**Catatan jujur soal cakupan:** APK ini punya total 181 file layout.
Yang sudah dikerjakan di paket ini difokuskan ke layar-layar yang akan
benar-benar dipakai user (chat, kontak, grup, status, profil, menu).
Belum semua 181 file disentuh — banyak di antaranya layar teknis/legacy
BlackBerry (setup wizard multi-step, barcode scanner/zxing, admin
password, dialog legal, dsb) yang kemungkinan besar tidak relevan untuk
pengalaman nostalgia di web. Lihat bagian "Yang masih belum dikerjakan"
di bagian bawah untuk daftar lengkap & rekomendasi mana yang perlu
dikerjakan vs mana yang sebaiknya dilewati.

**Prinsip tetap (ditegaskan ulang pemilik proyek, 13 Des 2026): SEMUA aset
visual (icon, logo, warna, teks, gambar) WAJIB asli dari APK BBM asli —
tidak ada yang boleh karangan/placeholder kalau asetnya memang ada di
APK. Yang BUKAN asli hanya database & server (pakai Supabase/Cloudflare
milik sendiri).** Konsekuensinya: kalau ada elemen yang masih ditandai
"belum diverifikasi/approximation" di bawah, itu BUKAN keputusan akhir —
itu artinya asetnya belum ketemu di APK, bukan sengaja diganti karangan.
Kalau ketemu nanti, harus diganti ke asli (lihat contoh v17: logo BBM di
setup wizard awalnya placeholder abu-abu, ternyata asetnya ada
(`ic_launcher.png`) dan sudah diganti ke asli).

## Sumber aset
Semua geometri, warna, dan gambar di paket ini diekstrak langsung dari file
`BBM_elqy_1.0.0.72.zip` (APK resmi BlackBerry Messenger versi 1.0.0.72,
2013) yang diunggah user. Ini BUKAN aset buatan Anthropic/Claude, dan BUKAN
milik proyek BBMate — hak cipta gambar dan desain asli tetap milik
BlackBerry Limited. Dicantumkan di sini untuk keperluan dokumentasi dan
transparansi sumber, sesuai permintaan pemilik proyek.

File sumber yang dipakai:
- `res/layout/list_item_message_incoming.xml`
- `res/layout/list_item_message_outgoing.xml`
- `res/drawable-xhdpi/chat_bubble_incoming.9.png` (nine-patch, 126x80px)
- `res/drawable-xhdpi/chat_bubble_outgoing.9.png` (nine-patch, 126x80px)
- `res/values/dimens.xml` → `conversation_chat_bubble_*`
- `res/values/colors.xml` → `conversation_chat_content`

## Status verifikasi per elemen

| Elemen | Status | Keterangan |
|---|---|---|
| Bentuk bubble (termasuk ekor) | Diverifikasi sesuai referensi | Decoded langsung dari nine-patch chunk (`npTc`) PNG asli: xDivs/yDivs/padding dibaca byte-per-byte, dikonversi ke `border-image-slice` CSS. Hasil render dicek visual (screenshot), bukan tebakan. |
| Warna bubble (putih) | Diverifikasi sesuai referensi | Sample pixel langsung dari file PNG asli. |
| Padding baris pesan (8dip) | Diverifikasi sesuai referensi | Diambil dari `dimens.xml`, didekode numerik langsung dari resources.arsc (bukan dari dokumentasi/katalog). |
| Ukuran avatar (40dip) | Diverifikasi sesuai referensi | Sama seperti di atas. |
| Warna teks bubble (`#000000`) | Diverifikasi sesuai referensi | Dari `colors.xml` → `conversation_chat_content`. |
| Warna & ukuran nama pengirim / timestamp | **Belum diverifikasi** | Style `ConversationSender` / `ConversationDate` dirujuk di layout tapi definisi lengkapnya belum didekode di pass ini. Nilai di CSS sekarang (`#3a6ea5`, `#7c7e81`) hanya perkiraan estetik, bukan hasil ekstraksi. |
| Ikon status centang (✓✓) | **Belum ada** | Masih teks placeholder `✓✓`, belum pakai drawable status asli (`ic_message_status_*` atau sejenis — belum dicari). |
| Avatar foto kontak | **Belum ada** | Masih kotak abu-abu placeholder. |

## Cara pakai
Buka `demo.html` di browser untuk lihat hasilnya, atau ambil
`chat-bubble.css` + folder `assets/` dan tempel ke project, lalu pakai
struktur HTML seperti di `demo.html`:

```html
<div class="bbm-message-row incoming">
  <div class="bbm-avatar"></div>
  <div class="bbm-bubble incoming">
    <div class="bbm-sender-name">nama pengirim</div>
    isi pesan
    <div class="bbm-timestamp">19.27</div>
  </div>
</div>

<div class="bbm-message-row outgoing">
  <div class="bbm-bubble outgoing">
    isi pesan
    <div class="bbm-timestamp">19.28 ✓✓</div>
  </div>
</div>
```

## Komponen #2 — Chat list row (`chat-list.css` + `demo-chatlist.html`)

Sumber: `res/layout/list_item_chat.xml`, `res/layout/fragment_chats.xml`,
`res/drawable/list_item_default_background.xml`, dimens & colors terkait.

| Elemen | Status |
|---|---|
| Warna highlight baris terpilih (`#00a8df`) | Diverifikasi sesuai referensi (color/selection_and_info di resources.arsc) |
| Warna teks subjudul/tanggal (`#7c7e81`) | Diverifikasi sesuai referensi (color/listItemDate) |
| Padding kanan (10dip), tinggi judul (25dip), margin tanggal (5dip/4dip) | Diverifikasi sesuai referensi |
| Ukuran font tanggal | **Tidak literal** — nilai asli (12sp) terlalu kecil kalau dikonversi apa adanya ke px, dibulatkan manual supaya terbaca. Bukan hasil ekstraksi murni. |
| Bentuk avatar (bulat) & warna divider antar baris | **Belum diverifikasi** — style `ListItemAvatar` dan warna divider asli belum berhasil didekode |
| Foto avatar kontak | Sengaja TIDAK memakai foto `default_avatar_*.jpg` asli dari APK — itu foto orang sungguhan (kemungkinan karyawan/model stok BlackBerry era 2013), dipakai placeholder abu-abu polos saja untuk menghindari memakai foto wajah orang asli tanpa konteks. |

## Komponen #3 — Bottom navigation (`bottom-nav.css` + `demo-bottomnav.html`)

Sumber: `res/layout/view_main_tab_bar.xml`, ikon asli
`res/drawable-xhdpi/ic_tab_*.png` (termasuk logo BBM asli di ikon "Chats"),
warna & dimensi dari resources.arsc.

| Elemen | Status |
|---|---|
| Ikon 5 tab (Chats/Contacts/Groups/Updates/Invites) | Diverifikasi — file PNG asli dari APK, bukan gambar buatan |
| Label teks tiap tab | Diverifikasi — string asli dari resources.arsc |
| Warna background bar (hitam) | Diverifikasi |
| Tinggi bar (62.5dip asli) | Diverifikasi |
| Warna highlight tab aktif | **Belum diverifikasi** — masih placeholder abu-abu gelap, style selector asli belum didekode |
| 2 slot "overflow" (icon-only, di ujung kiri & kanan layout asli) | **Sengaja tidak disertakan** — belum jelas apakah itu tab navigasi biasa atau elemen lain (tombol menu/search). Lihat catatan di bawah. |

**Catatan soal urutan tab:** Layout XML asli punya 7 slot:
`[ic_tab_taboverflow, tanpa label] [Invites] [Updates] [Chats] [Contacts] [Groups] [ic_tab_actionoverflow_centered, tanpa label]`.
Komponen ini cuma pakai 5 tab berlabel yang jelas perannya. Kalau mau 2
slot overflow itu ikut disertakan, kasih tau — nanti ditambahkan dengan
status "belum diverifikasi perannya" sampai ketemu kegunaan pastinya.

## Komponen #4 — Emoticon picker (`emoticon-picker.css` + `demo-emoticons.html`)

Sumber: `res/raw/emoticons.json` (mapping nama & shortcut teks asli, 73
entri), `res/drawable/emoticon_0x*.png` (73 gambar emoticon asli, ukuran
native 96x76px).

| Elemen | Status |
|---|---|
| Gambar emoticon (73 biji) | Diverifikasi — file asli dari APK |
| Nama & shortcut teks (`:)`, `;)`, dll) | Diverifikasi — dari `emoticons.json` asli (ada bug encoding JSON di file aslinya, `\'` tidak valid, sudah diperbaiki saat parsing) |
| Layout grid (6 kolom, spacing, warna background abu) | **Belum diverifikasi** — `res/layout/emoticon_picker.xml` belum dibongkar detail, grid ini disusun manual supaya 73 emoticon muat rapi |
| Warna tombol/halaman (emoticon_button, page indicator) | **Belum dikerjakan** — ada asetnya di APK (`emoticon_button.png`, `emoticon_page_selected.png`, dll) tapi belum dipakai di komponen ini |

## Komponen #5 — System/Ping notice (`system-notice.css` + `demo-systemnotice.html`)

Dipakai untuk pesan PING dan notifikasi sistem lain (misal "X bergabung
ke grup") — bukan bubble chat biasa. Sumber:
`res/layout/list_item_message_other.xml`,
`res/drawable-xhdpi/chat_message_divider.9.png`.

| Elemen | Status |
|---|---|
| Garis divider (`#b9b9b9`) | Diverifikasi — sample pixel langsung dari file asli (ternyata cuma garis tipis 1px, bukan bubble/fill) |
| Warna teks notice (`#262626`) | Diverifikasi — `color/message` dari resources.arsc |
| Padding (12dip/6dip/10dip asli) | Diverifikasi |
| Warna merah pada teks "PING!!!" | **Belum diverifikasi dari resource** — kemungkinan besar warna merah itu diterapkan lewat kode (styled span), bukan lewat file statis yang berhasil dibongkar di pass ini. Warna di CSS sekarang cuma perkiraan visual berdasar referensi screenshot lama. |

## Komponen #6 — Profil, status, PIN (`profile.css` + `demo-profile.html`)

Sumber: `res/layout/view_actionbar_profile.xml`,
`res/drawable/top_actionbar_profile_background.xml`,
`res/layout/list_item_status.xml`, `res/layout/list_item_change_status.xml`,
`res/layout/view_merge_invite_pin_input.xml`.

| Elemen | Status |
|---|---|
| Background header profil (putih) + divider (`#acacac`) | Diverifikasi |
| Ukuran avatar (55dip), margin nama, text size nama (16sp) | Diverifikasi |
| Background abu-abu PIN (`#FFDDDDDD`) | Diverifikasi — dari `view_merge_invite_pin_input.xml` |
| Padding status & change-status | Diverifikasi |
| Warna teks status, warna dot status (hijau=available), warna/border tombol Salin/Bagikan | **Belum diverifikasi** — placeholder visual |
| **PENTING:** Layar PIN gaya besar dengan tombol Salin/Bagikan/QR seperti di screenshot BBM OS lama yang pernah dikirim | **TIDAK ditemukan** di APK Android 1.0.0.72 ini — kemungkinan itu dari versi BlackBerry OS (non-Android) yang source-nya beda dan tidak ada di file yang diupload. Komponen di atas disusun dari elemen PIN input yang memang ada di APK Android ini, bentuknya lebih sederhana (bukan tiruan dari screenshot OS lama itu). |

## Komponen #7 — Input bar chat (`input-bar.css`)

Sumber: `res/layout/activity_conversation.xml` (bagian `ChatEditText` +
tombol emoticon), ikon asli `emoticon_button.png` / `emoticon_button_selected.png`.

**Temuan penting:** XML asli TIDAK punya tombol kirim terpisah. Kolom
input memakai `imeOptions="IME_ACTION_SEND"` — kirim pesan dilakukan
lewat tombol kirim di keyboard itu sendiri, bukan tombol/ikon di dalam
bar. Satu-satunya tombol di bar adalah toggle buka/tutup emoticon
picker. Ini beda dari tampilan BBMate sekarang yang punya tombol teks
"KIRIM" serta ikon lokasi/rekam — itu bukan elemen asli BBM.

| Elemen | Status |
|---|---|
| Warna bar (`#343434`), padding, text size | Diverifikasi |
| Ikon toggle emoticon | Diverifikasi — file asli |
| Tidak adanya tombol kirim terpisah | Diverifikasi (temuan dari struktur XML, bukan asumsi) |

## Komponen #8 — Broadcast / BC (`broadcast.css`)

Sumber: `res/layout/activity_send_broadcast.xml`.

| Elemen | Status |
|---|---|
| Warna background suggestion (`#dddddd`) & divider (`#aaaaaa`) | Diverifikasi — nilai hex ditulis langsung di XML asli |
| Padding/margin | Diverifikasi |
| Grid avatar kontak terpilih (CustomGridView) | **Belum dibangun** jadi komponen visual, baru kerangka dasar |

## KOREKSI pada komponen #4 (Emoticon picker)

Setelah membongkar `res/layout/view_emoticon_picker.xml`, ketahuan struktur
grid versi awal (6 kolom, scroll ke bawah) itu SALAH — cuma asumsi,
belum berdasar layout asli. Struktur sebenarnya: `GridLayout` dengan
`rowCount` TETAP = 4 (`integer/emoticon_picker_row_count`, diverifikasi
nilainya = 4), dibungkus horizontal ScrollView — jadi emoticon tersusun
4 baris dan di-geser ke SAMPING, bukan di-scroll ke bawah. `emoticon-picker.css`
sudah diperbaiki mengikuti struktur ini (`grid-auto-flow: column`,
`overflow-x: auto`). Footer page indicator sekarang juga pakai gambar
asli (`emoticon_page_selected.png` / `emoticon_page_unselected.png`).

## Komponen #9 — Group chat list (`group-chat-list.css` + `demo-groupchat.html`)

Sumber: `res/layout/list_item_group_chat.xml`. Temuan: geometrinya
(tinggi judul, margin, ukuran teks tanggal) **identik** dengan chat list
personal (`list_item_chat.xml`) — bukan asumsi, nilainya memang sama di
resource asli, cuma beda nama resource. Jadi komponen ini reuse
`chat-list.css`, cuma nambah modifier untuk badge jumlah anggota.

| Elemen | Status |
|---|---|
| Geometri (sama dengan chat list personal) | Diverifikasi |
| Badge jumlah anggota (warna cyan, bentuk pill) | **Belum diverifikasi** — XML asli tidak eksplisit menyebut elemen badge ini, styling tambahan konsisten tema |

## Komponen #10 — Contact profile detail (`contact-profile.css` + `demo-contactprofile.html`)

Sumber: `res/layout/fragment_profile_details.xml`, termasuk string asli
Bahasa Indonesia dari tabel string APK: **"Status:"** dan **"Tidak Ada
Pesan Status"** (bukan terjemahan manual gw, itu string resmi dari APK).

| Elemen | Status |
|---|---|
| Padding, text size, semua warna teks hitam (`#000000`) | Diverifikasi |
| String "Status:" / "Tidak Ada Pesan Status" | Diverifikasi — dari tabel string APK |
| Warna divider & warna teks location | **Belum diverifikasi** — placeholder |

## Komponen #11 — Attachment picker item (`attach-picker.css` + `demo-attach.html`)

Sumber: `res/layout/list_item_attach.xml` — semua nilai padding/margin/
textSize/warna ditulis literal langsung di XML (bukan lewat resource
dims terpisah), jadi pasti akurat.

| Elemen | Status |
|---|---|
| Padding, margin, text size, warna teks (`#000000`) | Diverifikasi (nilai literal di XML) |
| Ikon tiap jenis attachment (kamera, galeri, lokasi, dll) | **Belum diekstrak** — demo masih pakai ikon placeholder (emoticon_button.png), BUKAN ikon attachment asli |

## UPDATE Komponen #11 — Attachment picker (ikon & label asli ditemukan)

Ikon attachment asli ketemu: `res/drawable-xhdpi/ic_attach_picture.png`,
`ic_attach_location.png`, `ic_attach_contacts.png`, `ic_attach_voicenote.png`,
`ic_attach_appointments.png`, `ic_attach_file.png` — 6 ikon berwarna-warni
asli (gaya ikon Android 2013), BUKAN placeholder lagi.

Label teks juga ditemukan di tabel string APK, termasuk Bahasa Indonesia
aslinya: **Gambar, Lokasi, Kontak, Catatan Suara, Janji Temu, File**
(bukan terjemahan manual).

| Elemen | Status |
|---|---|
| 6 ikon attachment | Diverifikasi — file asli |
| Label Bahasa Indonesia | Diverifikasi — dari tabel string APK (locale `id`) |

## Komponen #12 — Group profile header (`group-profile.css` + `demo-groupprofile.html`)

Sumber: `res/layout/view_actionbar_group_profile.xml`.

| Elemen | Status |
|---|---|
| Ukuran avatar (55dip, sama dengan `avatar_size` di profil personal) | Diverifikasi |
| Warna teks jumlah anggota (putih) | Diverifikasi — literal `#FFFFFFFF` di XML |
| Warna teks nama grup (diasumsikan putih) | **Belum diverifikasi** — style yang dipakai belum didekode detail |
| Foto cover grup | **Belum ada** — masih placeholder warna solid abu gelap |

## Komponen #13 — Contact list row + search bar + invite list (`contact-list.css`, `search-bar.css`, `invite-list.css` + `demo-contactlist.html`)

Sumber:
- `res/layout/list_item_contact_list.xml`
- `res/layout/view_search_edit_text.xml`
- `res/layout/list_item_invite.xml`

| Elemen | Status |
|---|---|
| Padding row kontak (10dip/1dip), tinggi/margin judul (25dip/5dip) | Diverifikasi — literal dari `dimens.xml` |
| Warna judul (`#000000`), warna subtitle/status (`#7D7D7D`), warna tanggal (`#7C7E81`) | Diverifikasi — literal dari `colors.xml` |
| Ukuran font judul (19sp) & subtitle (16sp) | Diverifikasi nilai asli; **ukuran render CSS dibesarkan** dari hasil konversi literal murni (9.5px/8px) ke 15px/12.5px supaya kebaca — rasio asli (19:16) tetap dipertahankan |
| Lencana "sibuk" (busy badge) | Diverifikasi — pakai ikon asli `ic_busy_tiny.png`, posisi & ukuran dari `dimens.xml` |
| Tinggi search bar (56sp), margin (10dip) | Diverifikasi — literal dari `dimens.xml` |
| Tombol hapus teks pencarian | Diverifikasi — ikon asli `contact_search_cancel_mark.png` |
| Teks tombol "Batal" | Diverifikasi — string asli `string/cancel`, locale `id` = "Batal" |
| Warna background search bar | **Belum diverifikasi** — pakai abu-abu generik, referensi `@android:...divider` sistem Android tidak didekode presisi |
| Layout invite list (avatar, username, tanggal, greeting) | Diverifikasi posisi & dimensi dari XML; warna/ukuran font reuse dari token yang sama (listItemTitle/Date/Subtitle) |
| Tombol "Terima"/"Tolak" di invite | **Belum diverifikasi** — tidak ada di XML statis (aksi tombol di-handle programatik), styling warna aksen cyan dipakai ulang sebagai pendekatan visual |
| Bentuk avatar (kotak membulat) | **Belum diverifikasi** — asumsi, sama seperti komponen chat-list |
| Avatar foto kontak | **Belum ada** — placeholder abu-abu, bukan foto wajah asli (kebijakan proyek) |

## Komponen #14 — Status updates feed (`status-feed.css` + `demo-statusfeed.html`)

Sumber:
- `res/layout/list_item_update.xml` (feed status kontak lain)
- `res/layout/fragment_updates.xml` (wadah ListView)
- `res/layout/list_item_profile_updates.xml` (riwayat status di profil sendiri)

| Elemen | Status |
|---|---|
| Padding row (10dip/1dip), margin avatar (10dip), margin teks (4dip) | Diverifikasi — literal dari `dimens.xml` |
| Ukuran font judul (14sp) & tanggal (12sp) di feed | Diverifikasi nilai asli; dibesarkan di CSS render agar kebaca, sama seperti komponen #13 |
| Warna judul (`#000000` = `color/black`), warna tanggal (`#444444`) | Diverifikasi — dari `colors.xml` |
| Riwayat status profil sendiri: padding (10dip/8dip), font (14sp/12sp), warna (`#000000`/`#444444`) | Diverifikasi — semua nilai literal langsung di XML `list_item_profile_updates.xml`, bukan lewat resource tak langsung |
| Avatar di item feed | **Catatan**: layout asli memakai `@drawable/ic_launcher` sebagai placeholder statis (avatar asli di-set lewat kode saat runtime) — diganti kotak abu-abu generik di sini, bukan logo BBM, konsisten dengan avatar di komponen lain |
| Divider antar item | **Belum diverifikasi** — warna `drawable/list_item_default_divider` tidak didekode presisi, pakai abu-abu muda generik |

## Komponen #15 — Contact picker grid (`contact-picker.css` + `demo-contactpicker-broadcastgrid.html`)

Sumber: `res/layout/list_contact_picker.xml`

| Elemen | Status |
|---|---|
| Ukuran avatar (55dip, reused dari `avatar_size`), margin kanan (20dip) | Diverifikasi — literal dari XML |
| Ukuran font nama (18sp), warna (`#000000`) | Diverifikasi — literal di XML |
| Ukuran font header section (13sp), warna (`#000000`) | Diverifikasi — literal di XML |
| Divider biru aksen (`divider_blue_4_px.png`) | Diverifikasi — warna `#00A2E8` di-sample langsung dari pixel PNG asli (1x4px), bukan tebakan |
| Divider abu tipis (`divider_one_px.png`) | Diverifikasi — warna `#B9B9B9` di-sample langsung dari pixel PNG asli (1x1px) |
| Overlay seleksi kotak biru saat kontak dipilih | Diverifikasi — pakai gambar asli `selection_border.9.png` (20x20px), ditampilkan apa adanya tanpa stretch karena ukurannya tetap/kecil |
| Jumlah kolom grid (2) | Diverifikasi — `android:numColumns="2"` di `activity_send_broadcast.xml` |

## Komponen #16 — Grid penerima terpilih Broadcast (`broadcast-grid.css`)

Sumber struktur luar: `res/layout/activity_send_broadcast.xml` (`CustomGridView`, `numColumns="2"`, padding 5dip — **diverifikasi**).

**PENTING — ini BUKAN komponen yang sepenuhnya diverifikasi.** Item di
dalam grid (chip nama+avatar per penerima terpilih) tidak ditemukan
sebagai file layout XML statis terpisah di APK — kemungkinan besar
di-generate lewat kode Java saat runtime, jadi tidak ada geometri/warna
literal yang bisa diekstrak untuk chip itu sendiri. Styling chip
(bentuk pil, warna aksen cyan `#00a8df`) adalah pendekatan visual yang
konsisten dengan token warna yang sudah diverifikasi di komponen lain,
**bukan** hasil ekstraksi langsung. Ditandai eksplisit supaya tidak
diklaim sebagai "sesuai referensi".

## Komponen #17 — Grup: tile grid, member, event, update feed (`group-list.css` + `demo-grouplist.html`)

Sumber: `res/layout/list_item_group.xml`, `list_item_group_icon.xml`,
`list_item_group_member.xml`, `list_item_group_event.xml`, `list_item_group_update.xml`.

| Elemen | Status |
|---|---|
| Nama grup di tile (overlay gelap `#A0000000` + teks putih 13sp) | Diverifikasi — literal `colors.xml`/`dimens.xml` |
| Lencana "ada update" (`ic_badge.png`) | Diverifikasi — ikon asli, posisi margin 2dip literal |
| Overlay seleksi tile | Diverifikasi — pakai `selection_border.9.png` asli (reused) |
| Avatar anggota (55dip), margin (10dip), tinggi judul (25dip) | Diverifikasi — literal `dimens.xml` |
| Bar "admin" + ikon `admin_key.png` | Diverifikasi ikon asli & dimensi (19x10dip); warna background bar belum diverifikasi presisi (drawable `group_admin_key_background` tidak didekode detail) |
| Ikon jam (undangan pending) & ikon tambah kontak | Diverifikasi — ikon asli `ic_item_message_clock.png` / `ic_group_add_contact.png` |
| String "Undangan BBM ditunda" | Diverifikasi — string asli locale `id` |
| Padding baris event (5dip), lencana event baru | Diverifikasi — literal + ikon asli |
| Feed update grup: avatar, teks, tanggal | Diverifikasi dimensi/warna literal; teks contoh ("bergabung dengan grup", "menjadwalkan acara") pakai template string asli locale `id` |
| Foto cover grup | **Belum ada** — masih placeholder warna solid (lihat komponen #12) |

## Komponen #18 — Tipe pesan chat: foto, lokasi, panggilan, permintaan invite (`message-types.css` + `demo-messagetypes.html`)

Sumber: `list_item_message_picture.xml`, `list_item_message_location.xml`,
`list_item_message_call_event.xml`, `list_item_message_invite_request.xml`,
`list_item_message_not_available.xml`.

| Elemen | Status |
|---|---|
| Warna teks pengirim/caption/timestamp (`#262626`/`#555555`/`#686868`) | Diverifikasi — literal `colors.xml` (brightstyle_*) |
| Ukuran thumbnail foto/lokasi (70dip) | Diverifikasi — literal |
| Tombol aksi (Terima/Tolak/Batal, Izinkan/Tolak) | Diverifikasi — teks asli string table locale `id` |
| Garis putus-putus pemisah caption/thumbnail (`dotted_grey_repeat`) | **Belum diverifikasi presisi** — didekati pakai CSS gradient putus-putus, bukan hasil decode drawable XML asli |
| Pesan event panggilan | Diverifikasi struktur (teks tengah, `#000000` literal); isi teks contoh bebas ditulis sendiri krn template string panggilan tidak dicari di pass ini |
| Border/garis pembatas permintaan invite dalam chat (`chat_message_divider.9.png`) | Diverifikasi — reuse dari komponen #5 |
| Background pesan "tidak tersedia" | **Belum diverifikasi** — pakai abu generik, referensi warna sistem Android tidak didekode presisi |

## Komponen #19 — Slide menu / navigation drawer + dialog "Jadikan sebagai..." (`slide-menu.css` + `demo-slidemenu.html`)

Sumber: `fragment_slide_menu.xml`, `list_item_slide_menu.xml`,
`list_item_top_slide_menu.xml`, `list_item_bottom_slide_menu.xml`, `list_item_set_as.xml`.

| Elemen | Status |
|---|---|
| Warna background drawer (`#101010`) | Diverifikasi — literal `color/slide_menu_background` |
| Warna divider (`#282828`), warna judul (putih), subtitle (`#909090`) | Diverifikasi — literal `colors.xml` |
| Tinggi item menu (55dip), ukuran ikon (35dip), ukuran lencana (15dip) | Diverifikasi — literal `dimens.xml` |
| Label menu (Obrolan, Kontak, Grup, Undangan, Pembaruan, Pengaturan, Laporkan Masalah) | Diverifikasi — string asli locale `id` |
| Ikon menu per item | Reuse dari `ic_tab_*.png` (sudah diverifikasi di komponen #3) — item "Pengaturan"/"Laporkan Masalah" belum ada ikon aslinya, dibiarkan kosong |
| Background header drawer (foto profil) | **Belum diverifikasi presisi** — warna approx, referensi sistem Android tidak didekode |
| Dialog "Jadikan sebagai..." (padding 7dip, warna teks hitam literal) | Diverifikasi — literal XML |

## KOREKSI pada komponen #13 (Contact list)

Ditemukan saat menyusun full-screen mockup: ukuran avatar di
`contact-list.css` v9 pakai `55px` (nilai dip literal, tidak dibagi 2),
sedangkan SEMUA komponen lain yang reuse `avatar_size` (chat-list,
profile, group-list, invite-list, dll) konsisten pakai `27.5px`
(xhdpi/2, mengikuti konvensi dip-equivalent proyek ini). Ini bikin
avatar kontak tampil ~2x lebih besar dari seharusnya dan terlihat
jelas begitu disandingkan dengan komponen lain dalam satu layar.
Sudah diperbaiki ke `27.5px` di `contact-list.css` (avatar-wrap,
avatar, posisi busy-badge) — konsisten dengan komponen lain sekarang.
Juga sekalian memperbaiki `height` judul kontak yang tadinya bisa
ke-clip (diganti `line-height`), sama seperti koreksi di komponen #17.

## Komponen #20 — Top Action Bar (`action-bar.css`)

Sumber: `res/layout/view_actionbar_title.xml`, `view_actionbar_contact_status.xml`, `view_back_button.xml`.

| Elemen | Status |
|---|---|
| Ukuran teks judul (19sp), warna putih | Diverifikasi — literal `style/ActionBarTitleTextStyle` |
| Ukuran subteks status kontak (13sp) | Diverifikasi — literal `dimens.xml` |
| Margin avatar-status di actionbar kontak (10dip) | Diverifikasi — literal |
| Teks "Back" dgn icon `back.png` | Ikon asli diverifikasi; label "Back" tidak dipakai di versi web ini (pakai panah saja) |
| **Warna background action bar (hitam)** | **BUKAN hasil ekstraksi literal** — action bar BBM dirender lewat tema sistem Android, bukan View biasa di XML, jadi tidak ada satu nilai warna tunggal yang bisa diekstrak untuk ini. Dipakai hitam solid, konsisten dengan warna bottom-nav yang sudah diverifikasi dan tampilan asli di screenshot referensi user — ditandai sebagai pendekatan, bukan ekstraksi |
| Warna tombol "quick chat" bulat di kanan actionbar kontak | **Belum diverifikasi** — `quick_chat_button_background` drawable tidak didekode detail, pakai abu gelap approx |

## Full-screen mockup (gabungan komponen jadi layar utuh)

Sesuai arahan: fitur utama (chat, kontak, profil/status, ping, emoticon,
PIN) digabung jadi tampilan **layar penuh**, bukan cuma potongan
komponen lepas-lepas, supaya langsung kelihatan gimana hasil akhirnya.
File-file ini murni menggabungkan CSS/komponen yang sudah ada di atas —
tidak ada nilai baru yang diekstrak, cuma disusun jadi satu halaman:

- `screen-chats.html` — Layar daftar obrolan (action bar + chat list + bottom nav)
- `screen-conversation.html` — Layar percakapan 1-on-1 (action bar kontak + bubble chat + PING + input bar + toggle emoticon picker)
- `screen-contacts.html` — Layar daftar kontak (action bar + search bar + contact list + bottom nav)
- `screen-profile.html` — Layar profil saya (action bar + header profil + segmented control Detail/Pembaruan + mood/status + Copy PIN + lokasi + riwayat status)
- `screen-addcontact-pin.html` — Layar Tambah Kontak via PIN (dipanggil dari aksi "+" di Contacts)
- `screen-broadcast.html` — Layar kirim Broadcast/BC (search + chip penerima terpilih + grid pilih kontak + tulis pesan)
- `screen-groups.html` — Layar daftar Grup + Profil Grup (tile grid, header grup, anggota, aktivitas)

`phone-frame.css` adalah pembungkus visual murni untuk keperluan
dokumentasi/demo (bukan dari APK) supaya gampang dilihat sebagai satu
layar utuh.

## KOREKSI PENTING pada komponen PIN (#6) & foto cover grup (#12/#17)

Diminta pemilik proyek untuk disesuaikan ulang 1:1 dengan yang BENERAN
ada di APK, bukan pendekatan/placeholder. Dua perbaikan:

**1. PIN section (`profile.css`) — sebelumnya KARANGAN, sekarang diperbaiki:**
Versi v1-v12 menampilkan "PIN BBM" milik sendiri + tombol "Salin"/"Bagikan".
Itu **tidak pernah ada di XML manapun di APK ini** — dicek ulang, satu-satunya
layout terkait PIN di seluruh APK adalah `view_merge_invite_pin_input.xml`,
dan isinya adalah form **"Tambah kontak via PIN"** (masukkan PIN orang lain
untuk invite), bukan tampilan PIN sendiri. Tidak ada tombol Salin/Bagikan/QR
di APK Android 1.0.0.72 ini sama sekali. Komponen sudah disusun ulang
mengikuti struktur XML asli: label "PIN:" (literal, style `InvitePinLabel`
16sp) → grid saran kontak 2 kolom (opsional) dengan highlight `#7EC1D7`
(literal dari `invite_suggestion_background.xml`, state `activated`) →
input bergaya underline warna `#83888E` (literal `style/BB10EditNoBox`) →
divider tipis → area hasil pencarian background `#DDDDDD` (literal). Semua
nilai di komponen baru ini **diverifikasi**, bukan pendekatan.
Layar "PIN saya besar + Salin/Bagikan/QR" dari screenshot referensi lama
tetap TIDAK ADA sumbernya di APK ini — kemungkinan dari BBM versi
BlackBerry OS (bukan Android) yang filenya tidak diupload ke sesi ini.

**2. Foto cover grup (`group-profile.css`, `group-list.css`) — sebelumnya placeholder abu, sekarang pakai aset asli:**
APK ini ternyata punya 15 gambar `res/drawable/default_group_1.png` s/d
`default_group_15.png` — ikon default generik bawaan BBM (rumah, hati,
siluet orang, cangkir, bunga, topeng teater, headphone, dll, masing-masing
di atas background gradasi warna berbeda, ukuran asli 248x248px). Ini
yang dipakai aplikasi asli kalau grup belum diset foto custom-nya sendiri.
8 dari 15 varian sudah disalin ke `assets/groups/defaults/` dan dipakai
sebagai background tile grid grup & header profil grup (kelas `.default-1`
s/d `.default-8`). Bukan foto wajah asli siapa pun, bukan gambar buatan
baru — murni aset bawaan APK yang sebelumnya kelewat saat scan pertama.
Gradasi gelap tipis di bawah foto (di header profil grup, supaya nama
putih tetap kebaca) adalah pendekatan UI, bukan ekstraksi literal.

## KOREKSI RONDE KEDUA — menutup sisa "belum diverifikasi" di fitur utama

Diminta lanjutin sampai bener-bener 100% buat fitur utama. Dicek ulang
semua catatan "belum diverifikasi" yang masih nempel di komponen fitur
utama, dan berhasil ditutup beberapa:

- **Tombol "quick chat" di action bar kontak**: ternyata bukan lingkaran
  warna solid (dugaan lama), tapi selector yang merujuk ke ikon asli
  `ic_top_new_chat.png` — diverifikasi dari `quick_chat_button_background.xml`, sudah dipakai di `action-bar.css`.
- **Bar "admin" di member grup**: ternyata gradasi ORANYE asli
  (`#CB6001` → `#D2771C`), bukan hitam transparan (dugaan lama) —
  diverifikasi dari `group_admin_key_background.xml`.
- **Warna divider generik** (dipakai di feed status, pesan "tidak
  tersedia"): disamakan ke `#D6D6D6`, di-sample langsung dari pixel
  `list_item_default_divider.9.png` asli (sebelumnya cuma abu-abu
  perkiraan).
- **Layar Contacts ternyata punya struktur tambahan** yang kelewat di
  pass sebelumnya (`fragment_contacts.xml`): ada garis pemisah asli
  (`grey_divider_line.png`, warna `#C8C8C8` di-sample langsung) di
  bawah search bar, lalu header "Kontak" + **grid Kontak Favorit 3
  kolom** (`integer/contacts_grid_column_count` = 3, verified), baru di
  bawahnya list kontak biasa. Sudah ditambahkan sebagai elemen baru di
  `search-bar.css` + dipasang di `screen-contacts.html`. String asli
  locale `id`: "Kontak", "Anda tidak mempunyai kontak.", "Undang ke BBM"
  (buat state kosong kalau belum ada kontak sama sekali).

**Yang MASIH belum bisa diverifikasi** (dicek ulang, tapi memang mentok):
- Background `com.bbm.ui.SearchEditText` (search bar) — custom View,
  warnanya didefinisikan di kode Java yang di-compile, bukan di resource
  XML/arsc yang bisa diekstrak dari sini. Tetap abu-abu generik.
- Warna background action bar (hitam) — action bar dirender lewat tema
  sistem Android, bukan View biasa di XML. Tetap pendekatan (reuse warna
  bottom-nav yang sudah verified).
- Warna teks nama grup di header profil grup (asumsi putih) — style
  `@7F0E0005` yang dipakai belum berhasil didekode sampai ke warna
  konkretnya.
- Chip penerima broadcast — tetap seperti catatan sebelumnya, strukturnya
  memang di-generate lewat kode, bukan XML statis.

## KOREKSI PENTING RONDE 3 — ternyata tombol "Copy PIN" itu BENERAN ADA

Pas ngerjain layar profil sendiri yang utuh (`activity_own_profile.xml`
+ `fragment_own_profile_details.xml`), ketemu fakta yang mengoreksi
catatan ronde sebelumnya: string `profile_default_pin` = **"PIN: 00000000"**
dan `profile_copy_pin` = **"Copy PIN"** itu literal ada di resource table
APK ini (keduanya gak diterjemahin ke bahasa Indonesia, tetap Inggris).
Cuma lokasinya BUKAN di layar yang saya kira sebelumnya — ini bagian dari
layar **"Profil Saya" (edit)**, bukan layar invite-by-PIN yang terpisah.

Jadi sekarang ada 2 komponen PIN yang BEDA, dua-duanya nyata dari APK:
1. **`own-profile.css`** (baru) — baris "PIN: [pin saya]" + tombol "Copy PIN"
   literal, muncul di tab "Detail" layar Profil Saya sendiri
   (`screen-profile.html`, sekarang direstrukturisasi pakai segmented
   control "Detail"/"Pembaruan" asli, bukan cuma dump semua elemen jadi satu).
2. **`profile.css`** (komponen #6, tidak berubah) — form "Tambah kontak via
   PIN" buat invite orang lain, sekarang dipindah ke layar terpisah
   `screen-addcontact-pin.html` (lebih akurat secara konteks, karena di
   app asli ini dipanggil dari aksi "+" di Contacts, bukan nempel di
   profil sendiri).

Mohon maaf atas koreksi bolak-balik di bagian PIN ini — supaya jelas:
yang sekarang final dan sudah diverifikasi dari string table + layout XML
langsung adalah versi di atas.

Detail tambahan yang ikut diverifikasi saat membangun ulang layar ini:
- Background putih activity_own_profile (`#FFFFFFFF` literal)
- `own_profile_mood_margin_top` = 4dip, `mood_text_size` = 16sp (literal)
- Background spinner status = `#ebebeb`, di-sample dari pixel
  `own_profile_status_current_background_normal.9.png` asli
- `style/SettingsButton` (tombol Copy PIN) width = 120dip (literal)
- `profile_list_background.xml` (background area lokasi) = border atas
  abu `#CCCCCC` 1dip + putih (literal, layer-list)
- String tab "Detail" / "Pembaruan" — locale `id` (verified)
- String hint mood "Apa yang Anda pikirkan?" — locale `id` (verified)

## Yang masih belum dikerjakan
**Prioritas tinggi (relevan untuk pengalaman inti, sebaiknya dikerjakan lanjut):**
- ~~Layar PIN versi besar~~ — SELESAI dicek ulang: sumbernya memang tidak ada di APK ini, dan komponen PIN sudah dikoreksi mengikuti struktur asli yang benar-benar ada (lihat "KOREKSI PENTING" di atas)
- ~~Foto cover grup~~ — SELESAI, sudah pakai aset asli `default_group_N.png` (lihat "KOREKSI PENTING" di atas)
- Chip penerima broadcast — struktur asli tidak ditemukan di XML statis (lihat catatan komponen #16)
- ~~Layar profil sendiri lengkap~~ — SELESAI, lihat "KOREKSI PENTING RONDE 3" di atas (`own-profile.css` + `screen-profile.html` direstrukturisasi)
- ~~Layar pengaturan (`activity_settings.xml`)~~ — SELESAI (v16): `settings-screen.css` + `screen-settings.html`. Semua label Indonesia, dimen padding, warna BlackBerry ID label, style `Common.Switch`/`Common.Label`/`SettingsButton`/`SettingsDrillDown` terverifikasi dari resources.arsc. Warna thumb/track toggle Switch Android & warna hijau "on" TIDAK diverifikasi (native Android widget, bukan resource com.bbm) — ditandai di CSS.
- ~~Setup wizard (3 layar utama: welcome, buat profil+PIN, undang teman)~~ — SELESAI (v16): `setup-wizard.css` + `screen-setup.html`, dari `activity_setup.xml`, `activity_setup_complete.xml`, `activity_setup_invite.xml`. Ini konfirmasi TAMBAHAN bahwa layar "PIN besar" yang benar-benar ada di APK cuma muncul SEKALI di sini (saat create account, bareng input nama, tanpa tombol Salin/Bagikan) — konsisten dengan koreksi PIN sebelumnya. Logo BBM di layar welcome tidak ada `android:src` di XML (di-set di kode Java) jadi ditandai placeholder, bukan diklaim asli. Gradient tombol & warna footer diverifikasi dari `setup_button_background.xml` + sample pixel nine-patch.
- Action bar varian lain (`view_actionbar_title.xml`, `view_actionbar_two_buttons.xml`, dll) — belum disentuh

**Prioritas rendah / kemungkinan dilewati (layar teknis/legacy BlackBerry, kecil kemungkinannya relevan untuk versi web nostalgia):**
- Sisa setup wizard non-inti (`activity_setup_loading.xml`, `activity_setup_in_progress.xml`, `activity_setup_error.xml`, `activity_setup_upgrade_needed.xml`, `activity_setup_switch_devices.xml`, `activity_setup_for_all.xml`) — layar transisi/error teknis pairing BlackBerry ID, nilai tambah kecil untuk web
- Barcode scanner (`capture.xml`, `encode.xml`, `cropimage.xml`, `activity_show_barcode.xml`) — pakai library ZXing, kamera native
- Admin password/add/edit (`activity_admin_*.xml`) — fitur enterprise BES, di luar konteks nostalgia personal
- Legal/report problem (`activity_legal.xml`, `activity_report_problem.xml`, `setup_report_problem.xml`)
- Beberapa dialog generik (`dialog_datetime.xml`, `dialog_info_and_checkboxes.xml`) — kemungkinan dipakai di banyak tempat, nilai tambahnya kecil

Kalau user mau semua (termasuk yang prioritas rendah) tetap dikerjakan,
bilang aja — tapi disarankan fokus ke prioritas tinggi dulu karena yang
rendah itu makan waktu besar untuk manfaat kecil ke pengalaman nostalgia
BBM-nya sendiri.

Jangan klaim komponen-komponen itu sudah sesuai referensi sampai ada
paket lanjutan dengan proses verifikasi yang sama (ekstrak nilai asli →
render → cek visual).

## Instruksi integrasi untuk ChatGPT
1. Jangan ganti struktur data/Supabase yang sudah ada — ini murni
   komponen tampilan.
2. Ganti markup bubble pesan yang sekarang (list polos) dengan struktur
   HTML di atas, pasang `chat-bubble.css`, taruh folder `assets/` di
   path yang sesuai.
3. Isi `bbm-avatar` dengan foto profil kontak asli kalau sudah ada
   datanya di Supabase; kalau belum, biarkan placeholder abu-abu.
4. Ganti teks `✓✓` dengan ikon status asli begitu sudah ditemukan file
   sumbernya (laporkan dulu kalau tidak ketemu, jangan menebak).
5. Update `PROGRESS.md`: Chat bubble → `Diverifikasi sesuai referensi`
   (boleh dicatat begini karena sudah melalui proses ekstraksi +
   render-check, bukan klaim kosong).

## v19 — suara asli (PING)
Ketemu 2 file audio asli di `res/raw/`: `beep.ogg` (0.2 detik — ini suara
PING aslinya) dan `notification_bbm.wav` (2 detik — notif pesan masuk
biasa, belum dipasang ke screen manapun, tinggal dipakai kalau perlu).
Keduanya disalin ke `assets/sounds/`. `screen-conversation.html` sekarang
punya tombol PING fungsional (JS kecil) yang mainin `beep.ogg` beneran
dan nambah notice "PING!!!" baru ke chat — satu-satunya interaktivitas
nyata di paket ini sejauh ini, sisanya murni tampilan statis.
