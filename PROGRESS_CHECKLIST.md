# Progress Checklist — BBM Nostalgia

Dokumen ini hanya mencatat status yang didukung bukti. Aturan dan keputusan pemilik lengkap ada di [PROJECT_SOURCE_OF_TRUTH.md](PROJECT_SOURCE_OF_TRUTH.md).

## Arti status
- **SELESAI**: bukti yang disyaratkan tersedia dan diverifikasi.
- **SEBAGIAN**: sebagian bukti/pekerjaan tersedia; masih ada gap.
- **BELUM**: belum dikerjakan.
- **DIBEKUKAN**: sudah disetujui pemilik; jangan diubah tanpa permintaan atau bug terkonfirmasi.
- **DILARANG**: tidak termasuk lingkup yang disetujui.

## Keputusan pemilik
| Area | Status | Catatan |
|---|---|---|
| Login | **DIBEKUKAN** | Sudah disetujui pemilik. Jangan ubah. |
| Emotikon/picker | **DIBEKUKAN** | Sudah disetujui pemilik. Jangan ubah. |
| Grup | **DILARANG** | Placeholder saja; jangan aktifkan fungsi atau CRUD. |
| `main` | **DILARANG** | Semua kerja hanya pada branch preview. |
| Database/Supabase | **DILARANG untuk tahap ini** | Tidak ada perubahan database/migrasi/RLS. |
| Deployment | **DILARANG tanpa izin** | Tidak deploy preview/production. |

## Tahap 0 — Dokumentasi
- [x] Dokumen sumber kebenaran tunggal dibuat: `PROJECT_SOURCE_OF_TRUTH.md`.
- [x] Instruksi agent disederhanakan agar menunjuk dokumen utama.
- [x] README, roadmap, dan checklist diselaraskan.
- [x] Label historis/legacy dipasang pada catatan lama yang terindeks di indeks dokumen: audit kronologis, referensi historis, dan paket UI lama.
- [x] Pemeriksaan konsistensi dokumen inti dan dokumen historis yang tercantum di indeks selesai; status tahap dan fokus agent diselaraskan pada commit dokumentasi ini.

## Tahap 1 — Provenance aset APK
**Status: SELESAI — seluruh 1.905 blob repository cocok dengan sumber APK.**
- [x] ZIP APK sumber dikenali; ukuran 13,291,210 byte.
- [x] Paket ekstraksi 1.905 file `res/` dan `assets/` dibandingkan langsung dengan APK; tidak ada file hilang, ekstra, atau berbeda byte.
- [x] Seluruh 1.905 destination path di manifest ditemukan di Git tree branch preview.
- [x] SHA-256 source/destination pada manifest sama pada seluruh 1.905 baris.
- [x] Alias Ping yang diketahui mismatch diganti dengan byte drawable APK dan dibaca ulang untuk memastikan sama.
- [x] Verifikasi independen seluruh 1.905 Git blob repository terhadap byte file dalam ZIP APK sumber; seluruh hash Git blob cocok, 0 hilang, 0 mismatch (17 Desember 2026).
- [x] Petakan seluruh 130 alias web: 125 exact-byte, 2 konversi bubble nine-patch, dan 3 alias inputbar (1 dipulihkan exact-byte, 2 crop nine-patch mdpi).
- [x] Verifikasi pixel RGBA seluruh konversi nine-patch yang tercatat: dua bubble chat dan dua background inputbar; metadata Android `npTc` memang tidak byte-identik pada konversi browser.
- [x] Pulihkan `assets/inputbar/attach.png` byte-identik dari `drawable-xhdpi/attach.png` (blob SHA identik).
- [x] Persempit kandidat density dua background inputbar ke nine-patch mdpi berdasarkan ukuran konten setelah border 1 px dibuang.
- [x] Verifikasi pixel dua background inputbar terhadap crop konten nine-patch mdpi: ukuran cocok dan seluruh pixel RGBA identik (20×21 dan 22×23).

Rujukan: `APK_ASSET_AUDIT_2026-12-16.md`, `APK_IMPORT_GAPS.md`.

## Tahap 2 — Pemetaan UI dari APK
**Status: SEBAGIAN / audit teknis tersedia; belum ada verifikasi visual menyeluruh.**
- [x] Struktur composer, FooterActionBar, AttachActivity, secondary slide menu, dan jalur native PingMessage telah ditelusuri dalam audit APK.
- [x] Cocokkan ulang shell runtime HEAD: composer input+emoticon; FooterActionBar web (Back/Invite More/Attach/overflow; Send lewat Enter sesuai keputusan owner); AttachActivity pribadi berisi Camera kondisional, Gallery, dan Voice Note placeholder sesuai DEX; overflow percakapan memiliki Ping/Send placeholder/Attach/Invite More/Copy Chat.
- [ ] Verifikasi visual/struktur overflow web terhadap secondary slide menu APK. Web memiliki lima baris aksi (termasuk Send placeholder); selector pressed native kini sudah dipetakan dan diterapkan, tetapi bentuk panel, animasi slide, urutan lengkap, serta screenshot parity belum terbukti setara.
- [x] Ekstrak `constructAttachListData` dan resolve resource table: chat pribadi = Camera kondisional, Gallery, Voice Note; conference = Voice Note saja.
- [x] Verifikasi dari DEX/resource table: Camera dan Gallery memakai `ic_attach_picture`; Voice Note memakai `ic_attach_voicenote`. `ic_camera` dan `ic_attach_appointments` bukan ikon row AttachActivity yang teridentifikasi.
- [x] Decode struktur binary XML `activity_attach.xml`, `list_item_attach.xml`, `view_footer_actionbar.xml`, dan `view_footer_actionbar_item.xml`.
- [x] Decode varian `layout-v17/list_item_attach.xml`: tiga view sama, tetapi memakai resource dimensi dan atribut RTL start/end.
- [ ] Resolve resource ID dimensi/background varian v17; terblokir karena `resources.arsc` / `res/values*/` tidak ada.
- [x] Verifikasi nilai literal baris attachment: padding 7dp; padding ikon 1dp kiri/atas dan 7dp kanan; teks 17sp; margin atas 7dp; satu baris.
- [x] Resolve resource table APK: FooterActionBar 64dp, padding vertikal item 5dp, BottomActionBar 10sp, enabled text #FFFFFF, disabled text #909090; CSS preview cocok pada font scale default.
- [ ] Verifikasi state pressed/disabled dan screenshot FooterActionBar native/browser pada viewport/density yang sama.
- [x] Petakan ikon runtime AttachActivity: `ic_attach_picture` dan `ic_attach_voicenote` exact APK xhdpi 75×75; aset Location/Contacts/File tetap ada di arsip tetapi bukan row native.
- [x] Petakan `divider_attach_list` native untuk ldpi/mdpi/hdpi/xhdpi; Activity memang mereferensikannya.
- [x] Terapkan divider APK mdpi 1×2px pada `.bbm-attach-item` melalui `background-image` dan `repeat-x` di `attach-picker.css`.
- [x] Resolve resource table header ActionBar: background 48dp, avatar 55dp, title 20sp, contact name 19sp, status 13sp, profile name 16sp, Quick Chat 40dp dan margin 10/7dp; CSS preview diselaraskan.
- [ ] Bandingkan ukuran ikon dan hasil divider Attachment serta posisi/clipping header/avatar melalui screenshot APK/browser pada density/viewport yang sama; implementasi CSS belum menjadi bukti parity visual.
- [ ] Verifikasi state, ikon, urutan FooterActionBar dan seluruh opsi Attach Activity terhadap APK.
- [x] Verifikasi runtime terbaru: Voice Note adalah placeholder visual tanpa pemanggilan getUserMedia/MediaRecorder atau permintaan izin mikrofon.
- [ ] Uji Camera capture hint dan Gallery picker pada browser target. Voice Note tetap placeholder sampai owner menyetujui aktivasi mikrofon.
- [ ] Rancang representasi PingMessage web hanya setelah ada kontrak yang disetujui; jangan ubah schema/backend tanpa izin.
- [x] Tambahkan layar detail profil kontak yang dapat dibuka dari header kontak di percakapan; stylesheet kini dimuat, avatar 55dp ditampilkan, dan tombol kembali ke obrolan tersedia. Struktur dasar menggunakan field profil yang memang sudah tersedia; nilai PIN/lokasi tidak direkayasa. Screenshot parity dengan APK tetap terbuka.
- [ ] Selesaikan peta setiap layar aktif ke layout/menu/drawable/string/dimens APK.
- [ ] Pisahkan nilai yang benar-benar terverifikasi dari placeholder/perkiraan CSS.
- [ ] Sediakan screenshot APK dan browser dengan viewport yang sama.

Rujukan: `APK_SOURCE_AUDIT.md`, `HARDCORE_UI_FIDELITY_2013.md`.

## Tahap 3 — Implementasi UI
**Status: SEBAGIAN — implementasi terisolasi dimulai atas permintaan owner 17 Desember 2026; verifikasi browser belum dilakukan.**
- [x] Pulihkan navigasi bawah lima slot BBM; Undangan dan Pembaruan tetap di drawer.
- [x] Tambahkan baris Ping, Send placeholder, Attach, Invite More, dan Copy Chat pada overflow; gunakan ikon APK yang tersedia. Bentuk menu belum diklaim identik dengan native secondary slide menu.
- [x] Tambahkan Broadcast web dengan pemilihan kontak dan pengiriman pesan pribadi terpisah per penerima; tanpa perubahan schema/database. Retry melewati penerima yang terkonfirmasi berhasil; jika koneksi putus saat request, hasil penerima tersebut harus diperiksa manual sebelum retry.
- [x] Tambahkan ikon Broadcast/Send/Copy Chat dari APK, divider AttachActivity, dan ukuran ikon lampiran mengikuti density sumber (`ic_attach_picture`/`ic_attach_voicenote` xhdpi 37.5px).
- [x] Tambahkan static guards untuk navigasi lima slot, Broadcast, overflow, dan provenance ikon/divider.
- [ ] Uji Broadcast dengan dua akun dan banyak penerima, termasuk kegagalan parsial/retry.
- [ ] Uji Ping web; semantik protocol PingMessage native dan throttle masih belum tersedia.
- [ ] Login/emotikon tetap dibekukan; grup tetap placeholder.
- [ ] Setiap perubahan harus punya sumber APK dan verifikasi terpisah.

## Tahap 4 — Runtime dan rilis
**Status: BELUM.**
- [ ] Uji browser nyata dan console/network.
- [ ] Uji fungsi web yang disepakati.
- [ ] CI harus sukses pada commit terbaru.
- [ ] Pemilik menyetujui hasil visual dan fungsi.
- [ ] Izin eksplisit untuk ZIP final/deploy.

## Catatan penting
- Keberadaan aset dalam repository tidak membuktikan aset digunakan runtime.
- Hash manifest yang cocok tidak menggantikan re-hash independen semua file.
- Ping web saat ini belum terbukti setara dengan protocol PingMessage native.
- Run `BBMate static checks` pada commit `5b7a43d40ed57a03a6ae2232a8d14ad1c88e9381` (run `49885280209`, job `syntax` / `153731428818`) berstatus **failure**. Pengambilan log menghasilkan `BlobNotFound` 404; penyebab kegagalan **BELUM DIVERIFIKASI**. Jangan simpulkan mismatch versi cache sebagai penyebab tanpa log. Jangan klaim CI hijau sebelum ada run sukses pada commit terbaru.
- Run `BBMate static checks` pada commit `bf10058dba6a0e87566419e2c8543b207f92216f` (run `49981856445`, job `syntax` / `154064559588`) juga berstatus **failure**; job tidak menyediakan steps dan unduhan log menghasilkan `BlobNotFound` 404. Penyebab run terbaru **BELUM DIVERIFIKASI**. Pemeriksaan sintaks statis lokal untuk `bbm.js` dan `scripts/check-project.mjs` lulus, tetapi ini bukan pengganti CI.
- Run `BBMate static checks` pada commit `d0a694645a5abcf6b8c19d50e8a2c388a9c1e8b1` (run `49982290951`, job `syntax` / `154065973888`) juga **failure**; job tidak menyediakan steps dan unduhan log kembali `BlobNotFound` 404. Penyebab **BELUM DIVERIFIKASI**; pemeriksaan sintaks statis lokal lulus, tetapi bukan pengganti CI.
- Koreksi audit ini hanya mengubah dokumentasi; tidak ada perubahan kode aplikasi, database, login, emotikon, grup, `main`, atau deployment.

- Decode binary XML selesai sebagian; nilai resource literal baris attachment terverifikasi, sedangkan referensi dimens/style footer masih belum di-resolve. Rincian: `APK_SOURCE_AUDIT.md`.
- `classes.dex` dan `resources.arsc` tidak diimpor ke Git tree, tetapi tersedia di arsip APK sumber Library dan telah dipakai untuk audit AttachActivity. `res/values*/` tetap tidak tersedia sebagai file source; gunakan nilai ter-resolve dari resource table bila diperlukan.
- [x] Audit historis enam opsi web, alur upload 10 MB, serta permission policy; enam opsi bukan daftar native AttachActivity dan runtime kini diselaraskan ke DEX.

- [x] Verifikasi keberadaan dan ukuran PNG `divider_attach_list` untuk empat density APK; rincian SHA/dimensi ada di `APK_SOURCE_AUDIT.md`.

- [x] Periksa layout tambahan `view_quick_action_attachments.xml`, item layout, dan varian v17; ini grid quick-action terpisah dari AttachActivity ListView.
- [ ] Petakan pemanggil/adapter/handler quick-action grid setelah bytecode native tersedia.
- [x] Periksa recursive Git tree lengkap: `resources.arsc`, `public.xml`, `dimens.xml`, `styles.xml`, `colors.xml`, `strings.xml`, dan folder `res/values*/` tidak tersedia.
- [ ] Lakukan screenshot comparison native/web; screenshot dengan viewport dan density sama belum tersedia.


## Keputusan owner — Replikasi composer dan preview attachment (2026-12-17)

- [x] Keputusan owner: tombol Send pada layar dihapus; Enter mengirim pesan dan Shift+Enter membuat baris baru.
- [x] Task A — tombol Send layar dihapus dan handler Enter/Shift+Enter dipertahankan. Commit: `f9a70652f513c154b790a35f9c30b4dc2cf9cf6b`.
- [x] Task B — preview lampiran sebelum upload dengan ikon, nama, ukuran, progress XHR, dan pembatalan transfer aktif. Commit runtime: `5d00767c5b49bec4ca4cb4453a92ff3da23b2949`; commit CSS: `29d7063a8e37e4d7a69f1756dfa107fd68eaf477`.
- [x] Batas ukuran 10 MB dan pencegahan upload bersamaan diterapkan.
- [x] Jika insert metadata pesan gagal, aplikasi mencoba menghapus object yang sudah diunggah dan melaporkan kegagalan cleanup bila terjadi.
- [x] Pemeriksaan sintaks statis `bbm.js` lulus; referensi `sendBtn` sudah nol.
- [x] Static checker diperluas untuk mengunci perilaku preview, progress, cancel/abort, batas ukuran, cleanup, dan release upload lock; juga memastikan Location/Voice Note tetap placeholder tanpa API GPS/mikrofon serta sembilan aset ikon/divider Attachment tersedia.
- [ ] Uji browser nyata untuk chat pribadi via keyboard, Shift+Enter, preview, progress, cancel, batas 10 MB, cleanup, dan upload sukses.
- [ ] Uji end-to-end upload dan pesan pada dua akun; screenshot browser belum tersedia.
- [ ] CI sukses pada commit terbaru. Runner terakhir terblokir kebijakan billing; belum ada run sukses yang membuktikan CI.
- [ ] Deployment preview hanya setelah izin eksplisit owner.

Status: implementasi kode sudah tercommit; jangan menandai Tahap 3/4 selesai sebelum uji browser nyata, screenshot, dan CI berhasil.
Rujukan: `AUDIT_TEKNIS_APK_vs_WEB.md`.

- [x] Buka ulang arsip APK sumber dari Library; `classes.dex` tersedia di arsip walau tidak ada di Git tree repository.
- [x] Temukan `AttachActivity.constructAttachListData()`: empat lokasi konstruksi `AttachItem`, dengan Camera kondisional pada `hasSystemFeature("android.hardware.camera")`.
- [x] Identifikasi jalur handler yang tercatat eksplisit untuk Camera, Gallery/Picture, dan Voice Note.
- [x] Resolve label/ikon dan cabang handler AttachActivity dari DEX/resource table. Empat lokasi konstruksi adalah cabang alternatif: conference Voice Note saja; chat pribadi Camera kondisional, Gallery, Voice Note. Tidak ada row keempat yang tampil bersamaan.


### Audit lanjutan daftar Chats — 17 Desember 2026
- [x] Decode `list_item_chat.xml` dan resolve `ListItemAvatar`, `ListItemTitleField`, `ListItemSubtitleField` dari resource table.
- [x] Resolve avatar 55dp persegi, margin kanan 3dp; Busy 14dp dengan offset atas 10dp.
- [x] Resolve judul 19sp/#000000, subjudul 16sp/#7D7D7D, tanggal 12sp/#7C7E81 dengan margin 5dp/4dp.
- [x] Resolve row padding kanan 10dp dan bawah 1dp serta selection color #00A8DF.
- [x] Selaraskan `chat-list.css` dan tambahkan guard static checker untuk ukuran utama daftar Chats.
- [ ] Audit drawable normal/pressed dan divider native sampai ke pixel/density.
- [ ] Screenshot comparison APK/browser pada viewport, density, font scale, dan isi row yang sama; belum ada klaim parity visual.

- [x] Resolve `0x7f020298` sebagai `list_item_default_divider`; terapkan aset nine-patch mdpi pada batas bawah row dan tambahkan static guard.
- [ ] Decode state normal/pressed/activated dari `list_item_default_background` dan cocokkan pixel native/browser.


### Audit Contacts dan drawer — 17 Desember 2026
- [x] Decode fragment Contacts: SearchEditText, ListHeaderView, GridView 3 kolom, ListView; mode Grid/List adalah alternatif.
- [x] Resolve search area 56sp, header status 18sp, padding 8sp; grid spacing 2dp, label 13sp, overlay #A0000000.
- [x] Resolve list row: avatar 55dp, padding kanan 10dp/bawah 1dp, Busy 14dp dan offset 10dp, title 19sp, subtitle 16sp, title margin top 5dp.
- [x] Resolve drawer row 55dp, icon container 55dp, icon ImageView 35dp, title 22sp, subtitle 14sp, padding kanan 10dp; colors #101010/#282828/#FFFFFF/#909090.
- [x] Ganti ikon drawer ke drawable ic_mainmenu_* asli; ukuran intrinsic xhdpi dipetakan ke dp.
- [x] Tambahkan static guards untuk Contacts dan drawer.
- [x] Decode `list_item_slidemenu_background`: pressed memakai fill transparan dan stroke 2dp #00A8DF; CSS diselaraskan.
- [ ] Screenshot native/browser pada viewport serta density yang sama.


### Audit MainTabBar — 17 Desember 2026
- [x] Resolve tinggi bar 62.5dp, tab utama weight 1 dan margin kanan 1dp.
- [x] Resolve offset ikon 12dp, label margin bawah 8dp, label satu baris putih/shadow.
- [x] Verifikasi ukuran intrinsic ikon xhdpi: Chats/Contacts 28.5dp, Groups 31.5×26dp, overflow kiri 40.5dp, kanan 4×17dp.
- [x] Resolve gradien aktif #3D3D3D → #323232 dan nonaktif #313131 → #252525; garis 9-patch 0.5×4.5dp.
- [x] Terapkan PNG pressed asli untuk tab utama dan kedua tombol overflow.
- [x] Tambahkan guard static checker untuk geometri, warna, ikon, dan aset pressed.
- [ ] Screenshot perbandingan native/browser untuk memastikan hasil render final.


### Audit baris Undangan — 17 Desember 2026
- [x] Resolve avatar 55dp × 55dp dan margin kanan 10dp.
- [x] Resolve row padding kanan 10dp/bawah 1dp dan divider native.
- [x] Resolve nama 19sp, title height 25dp, margin atas 5dp.
- [x] Resolve tanggal 12sp dengan margin kiri 5dp/atas 4dp; greeting 16sp.
- [x] Ganti dimensi CSS yang sebelumnya diperkecil; tambah guard static checker.
- [ ] Verifikasi tampilan Invite native/browser melalui screenshot berdampingan.


### Feed Pembaruan — 17 Desember 2026
- [x] Avatar feed 55dp dan jarak 10dp.
- [x] Row padding kanan 10dp/bawah 1dp dan divider 9-patch asli.
- [x] Teks judul 14sp dan tanggal 12sp.
- [x] Riwayat profil: padding 10dp horizontal/8dp bawah, teks 14sp, tanggal 12sp, margin atas 4dp.
- [x] Tambah static checker untuk dimensi feed dan riwayat.
- [ ] Perbandingan screenshot dengan APK asli.


### Profil dan detail kontak — 17 Desember 2026
- [x] Koreksi padding detail kontak menjadi 7dp vertikal / 10dp horizontal.
- [x] Koreksi divider detail kontak menjadi 1dp.
- [x] Koreksi padding status profil sendiri menjadi 10dp dan jarak input status menjadi 15dp.
- [x] Koreksi margin vertikal nama profil menjadi 7dp.
- [x] Tambahkan static guards agar nilai dp tidak kembali dibagi dua.
- [ ] Screenshot perbandingan profil APK/browser dan validasi posisi akhir.

- [x] Koreksi label form PIN ke 16sp sesuai style InvitePinLabel dan tambahkan guard.


## Koreksi profil kontak (17 Desember 2026)
- [x] Struktur APK `fragment_profile_details.xml` diperiksa: pesan pribadi, status ketersediaan, dan wadah lokasi/zona waktu adalah bagian terpisah.
- [x] Pesan pribadi tidak lagi digandakan pada baris `Status:`; nilai baris tersebut sekarang menampilkan `Sibuk`/`Tersedia`.
- [x] Konten profil dibuat terlihat saat dibuka dari percakapan.
- [x] Tombol header kontak mendapat reset gaya tombol dan fokus keyboard.
- [ ] Verifikasi visual di browser/perangkat terhadap APK asli masih terbuka.


### Secondary slide-menu audit — 18 December 2026
- [x] Re-extract source APK and inspect `classes.dex` string table for secondary/right slide-menu and SlidingMenu helper identifiers.
- [x] Record distinct native builders/handlers found by identifier: right/secondary menu, common items, delete item, and context-menu variants.
- [x] Confirm secondary view resource is distinct from main drawer resources; retain `fragment_slide_menu.xml` as main-drawer evidence only.
- [ ] Disassemble DEX code items and trace `createRightSlideMenu` / `createSecondarySlideMenu` to actual item construction, conditions, and ordering.
- [ ] Resolve SlidingMenu secondary panel width, edge, shadow, touch/gesture thresholds, and animation from code/resources.
- [ ] Verify with native APK screenshot and browser screenshot at matching viewport/density/font scale.
- [ ] Only after evidence is complete, implement native-equivalent secondary panel; do not infer dimensions or order from string names.

**Audit limitation:** current DEX result is string-table reconnaissance only, not method-body disassembly. No menu geometry/order claim and no runtime menu change is made from this evidence. See `APK_SOURCE_AUDIT.md`.


### Secondary slide-menu method-body audit — 18 December 2026
- [x] Parse DEX class-data and method/prototype tables, then locate method code items for conversation secondary/context menus.
- [x] Confirm native conversation secondary-menu construction uses item IDs 0–4 plus a conditional item ID 6.
- [x] Confirm voice-note and picture-transfer context menus use separate ID ranges (11–12 and 7–10).
- [ ] Resolve numeric drawable/string resource IDs to symbolic names and determine the exact condition for item ID 6.
- [ ] Trace SlidingMenu panel width/offset, mode, touch behavior, and animation configuration from setup code/resources.
- [ ] Only after those checks, reconcile the web five-row popup with the native secondary slide menu and implement the evidenced structure.
- **Runtime unchanged:** no guessed panel geometry or row ordering was applied. Main branch, DB/auth, login, emoticons, and deployment remain untouched.


### Conversation secondary-menu row mapping and correction — 18 December 2026
- [x] Resolve DEX resource IDs to APK names/labels through `resources.arsc`.
- [x] Establish native order: Invite More, Attach, Send, Ping, Copy Chat.
- [x] Establish conditional Leave Chat row: shown when `Conversation.isConference == false`; omitted for conference conversations.
- [x] Reorder web rows, add non-destructive Leave Chat placeholder with original APK icon, and apply shared 55dp/35dp/22sp SlideMenuFragment row sizing.
- [x] Add static guards for exact order and placeholder-only Leave Chat behavior.
- [ ] Resolve native secondary panel width, shadow, right-edge animation, and touch thresholds before claiming full slide-panel parity.


### Conversation secondary-menu symbolic mapping — 18 December 2026
- [x] Resolve native row IDs and resource names: Invite More, Attach, Send, Ping, Copy Chat, and conditional Leave Chat.
- [x] Confirm native order: Invite More → Attach → Send → Ping → Copy Chat → Leave Chat.
- [x] Confirm Leave Chat is omitted for conference conversations (`Conversation.isConference == true`).
- [x] Web menu row order matches native; Leave Chat is hidden in group conversations and remains a placeholder in direct chats.
- [ ] Map native Send/Ping enabled-state predicates to safe web state before claiming full parity.
- [ ] Resolve secondary panel width/offset and transition timing from SlidingMenu resource/configuration code before replacing popup geometry.


### Secondary slide-menu geometry and motion — 18 December 2026
- [x] Trace `ChildActivity.onCreate`: SlidingMenu mode RIGHT (1), secondary layout `view_secondary_slide_menu`, and margin touch mode (1).
- [x] Resolve `main_tab_bar_view_tab_count = 5`; Activity computes `DisplayMetrics.widthPixels / 5` and supplies it as the behind offset.
- [x] Trace `CustomViewBehind.layoutContent`: primary and secondary content widths are measured as available width minus the behind offset; resulting secondary panel width is 80% of available SlidingMenu content width.
- [x] Resolve native shadow width to 10dp and shadow drawable to `slidingmenu_shadow`.
- [x] Confirm behind scroll scale 0, fade degree 0.35, and library smooth-scroll duration cap 200ms.
- [x] Confirm `showSecondaryMenu()` moves to above-content page index 2 (right-side secondary page).
- [x] Implementasi panel geser kanan sudah tercatat pada bagian **Web secondary-panel implementation** di bawah; item ini ditutup berdasarkan source CSS/JS, bukan klaim parity visual.
- [ ] Verify browser geometry/gesture and screenshot against the native APK; exact margin-edge threshold remains library-default and needs visual/runtime confirmation.
- **Runtime status (historis; superseded):** keterangan bahwa menu masih popup sudah tidak berlaku setelah implementasi panel geser kanan dan gesture pada bagian berikutnya. Uji fisik dan screenshot parity tetap terbuka.


### Web secondary-panel implementation — 18 December 2026
- [x] Move conversation menu out of the footer so it can occupy the activity content area independently.
- [x] Implement right panel at 80% app width, below the 48px ActionBar; shift conversation/composer/footer left 80% while open.
- [x] Keep native action row order, APK icons, 55dp row/icon slot, 35dp icon, 22sp label, and #101010 SlideMenuFragment background.
- [x] Preserve existing action handlers; close on selection, outside click, and Escape; keep accessible expanded/control state.
- [ ] Add native margin-edge swipe gesture after touch handling is verified on browser/mobile.
- [ ] Run browser interaction and screenshot comparison at matching viewport; not yet verified.
- [ ] Confirm GitHub Actions runner availability. The run for commit `3a3509ecf1bad4da6e794242f2a8566a2e68d4a5` ended in failure before exposing any job steps (runner ID 0, empty step list); it does not provide a code-level pass/fail diagnosis.


### Right-edge touch gesture — 18 December 2026
- [x] Add passive one-finger right-edge swipe-left to open the secondary panel.
- [x] Add passive one-finger swipe-right from the secondary panel's left boundary to close it.
- [x] Ignore vertical-dominant movement and clear pending gesture on touch cancellation.
- [x] Suppress the synthetic click following a completed edge gesture so it cannot immediately close the panel.
- [x] Source-level validation: JavaScript parses; open/close directions, thresholds, vertical guard, passive listeners, cancellation, and synthetic-click guard are present.
- [ ] Verify physical touch behavior and screenshot parity in a real Android browser.
- **Note:** 24px/28px web gesture zones are browser implementation thresholds, not claimed to be exact native library defaults.


### Secondary panel content alignment follow-up — 18 December 2026
- [x] Include the emoticon picker in the same 200ms content shift as the conversation, composer, and footer.
- [x] Include the picker in the reduced-motion override.
- [x] Recheck JavaScript syntax, panel geometry, hidden-state rule, and touch-handler presence after the CSS change.
- [ ] Verify in an actual browser/device; no browser session is connected in this run.


### Full project recheck — 18 December 2026
- [x] Confirm PR #14 is still draft/open/unmerged and preview HEAD is `336bc3522a89d06d9c20d01ccaffbaf3feff2bca`.
- [x] Record branch divergence from `main`: 629 ahead / 2 behind; no merge/rebase performed.
- [x] Source parse checks for `bbm.js`, `config.js`, `sw.js`; validate manifest JSON.
- [x] Confirm 25 local index references and all 33 required workflow file paths exist.
- [x] Inspect public client config, security headers, and service-worker shell references.
- [x] Record CI run 50121927356 failure; zero steps/logs unavailable, cause unverified.
- [x] Identify dormant legacy group code and checker mismatch with placeholder-only rule.
- [ ] Real browser/Android visual and interaction tests.
- [ ] End-to-end authentication, messaging, attachment, realtime, and Supabase RLS tests.
- [ ] Resolve CI run cause using accessible runner logs / successful rerun; do not infer the cause.
- [ ] Separately review and remove/disable dormant group paths and align static checker, without touching SQL/schema unless explicitly approved.


### Audit Chat List & Conversation v2 implementation — 18 December 2026
- [x] Set chat-list avatar corner radius to 3dp as specified by the uploaded audit v2.
- [x] Set conversation sender label to 17sp bold / #262626 and timestamp to 13sp / #686868.
- [x] Preserve message body text as #000000 for both incoming and outgoing bubbles.
- [x] Keep tab labels at 10sp on narrow viewports; remove the 9px responsive override.
- [x] Reduce conversation footer markup to Back (localized as “Kembali”) plus overflow only; remove obsolete Attach/Invite More inline buttons and their dead event bindings. Attach/Invite More remain available in the secondary menu.
- [x] Apply the owner's final decision: native seven-slot bottom bar in this exact order — left overflow, Undangan, Pembaruan, Obrolan (initially active), Kontak, Grup, right overflow. This supersedes the earlier five-slot + drawer decision.
- [x] Move Undangan and Pembaruan into their native bottom-bar slots and remove all tab destinations from the drawer; drawer remains for profile/settings utilities.
- [ ] Verify live-preview screenshot against APK for the seven-slot bar; do not mark visual parity complete until screenshot comparison is actually performed.
- [x] Scope the ActionBar to 64dp only when it contains the conversation contact-status header; preserve 48dp for home/title ActionBars using a dedicated :has() selector.
- [ ] Browser/Android screenshot comparison remains unavailable; visual parity is not claimed.
- **Scope:** CSS/markup/checker only. No production main branch, database/Supabase, auth/login, emoticon behavior, group feature, workflow, secret, or deployment changes.

- [x] Updated static checker expectations so the footer must omit inline Attach/Invite More while those actions remain in the secondary menu.
- [ ] Static checker execution and CI for this exact change set are not yet verified; GitHub reports no status checks/workflow runs for the latest recorded commit at the time of audit.

- [x] Update static project checks to require seven slots, exact left-to-right order, initially active Obrolan, and no drawer tab destinations.
- [ ] Verify the updated static checker and the latest GitHub Actions run; no successful result is claimed yet.


### Owner-final seven-slot navigation — 18 December 2026
- [x] Seven tab buttons are present in `bbm.js` in the exact owner-approved order: left overflow → Undangan → Pembaruan → Obrolan (initially active) → Kontak → Grup → right overflow.
- [x] Uses the original APK tab icons, shared equal-width tab button layout, 62.5dp bar height, 10sp white labels, 12dp icon top offset, and 8dp label bottom offset.
- [x] Undangan and Pembaruan no longer appear as drawer destinations; the left drawer retains profile/settings utilities only.
- [x] Static source-level assertions checked the seven button count, order, initial active Chats state, no drawer tab destinations, icon paths/sizes, CSS height/flex/offset/font/color values. These are source checks only, not a browser visual test.
- [x] Cloudflare Pages preview deployment for app commit `77d0f2946c2aba28c01b0496217244a6027ac821` completed successfully: `https://a344baaf.bbm-nostalgia-preview.pages.dev`.
- [ ] Live browser screenshot comparison is still blocked: the connected browser context is unavailable, web page fetch is inaccessible, and local Chromium navigation returns `ERR_BLOCKED_BY_ADMINISTRATOR`. Do not mark visual parity as verified.
- [ ] GitHub Actions `BBMate static checks` for commit `77d0f2946c2aba28c01b0496217244a6027ac821` failed (run `50218738438`, job `154880821392`). GitHub reports `runner_id: 0`, `runner_name` empty, and `steps: []`; the job failed before any workflow step ran, so the repository checker/syntax commands were not executed. Combined commit statuses are empty. Root cause is not exposed by the available run/job response; do not infer a source-code failure.
- **Safety scope:** branch `preview/bbm-original-ui-fixes` only. No `main` changes, production deployment, database/auth modifications, or paid usage.

### Repository visibility and latest CI status — 18 December 2026
- [x] Verify GitHub API reports repository visibility `public` (`private: false`); owner decision is intentional and supersedes historical private-repository guidance.
- [x] Update `DEPLOY.md` and `PROJECT_SOURCE_OF_TRUTH.md` to record the public-repository decision and its date/reason.
- [x] Search the current branch's Markdown documentation for explicit instructions to keep the GitHub repository private or not make it public; no other such active instruction was found in the files searched. Older policy is explicitly superseded in the source-of-truth document.
- [x] Check the workflow run for current preview HEAD `3a202a6f98bd37bcee46b8da4c2ba4aae26a31fd`: run `50218813534` (#1889, `pull_request`) is **failure**; `syntax` job has `runner_id: 0`, empty runner name, and no steps.
- [ ] Root cause of the latest Actions failure remains unverified. `cancel-in-progress: true` exists, but no evidence currently proves that this HEAD run was canceled by a newer run; do not attribute the failure to concurrency without evidence.
- **Safety scope:** docs only on `preview/bbm-original-ui-fixes`; no workflow changes, `main` changes, merge/rebase, database/auth changes, deployment, or paid usage.


## Implementasi fungsi lanjutan — 18 Desember 2026

Catatan ini memperbarui status runtime yang lebih lama pada bagian di atas.

- [x] Inbox realtime menangani seluruh pesan pribadi yang masuk, termasuk pesan teks dan Ping.
- [x] Status D/R memakai `delivered_at` / `read_at` yang sudah ada. Audit read-only menemukan policy UPDATE `messages_recipient_receipt` untuk penerima, sehingga implementasi tidak membutuhkan perubahan RLS.
- [x] Menu Send pada overflow percakapan mengirim pesan nyata melalui fungsi pengiriman yang sama dengan composer.
- [x] Pengaturan notifikasi, getar, nada dering, dan Jangan Ganggu berfungsi serta tersimpan lokal di browser.
- [x] Izin notifikasi browser diminta hanya setelah tindakan pengguna; notifikasi hanya ketika tab tidak aktif dan Notification API telah diizinkan.
- [x] (HISTORIS — SUDAH DICABUT) Voice Note pernah memakai MediaRecorder; keputusan owner terbaru menetapkan placeholder saja dan kode perekam telah dihapus.
- [x] Service worker cache v38.
- [ ] Uji browser nyata, dua akun, permission mikrofon, upload audio, dan D/R belum dilakukan.
- [ ] Push notification ketika browser ditutup belum tersedia; memerlukan subscription/push server dan perubahan backend yang belum diizinkan.
- [ ] Fitur Pengaturan berikut masih belum aktif: lokasi/negara/waktu, pembaruan musik, action bar keyboard, privasi status teman, tambah kontak satu ketukan, pertanyaan keamanan undangan, edit kontak terblokir, hapus riwayat, dan laporkan masalah. Fitur yang belum didukung ditampilkan sebagai keterangan, bukan kontrol palsu.
- [ ] Login dan emotikon tetap dibekukan; grup tetap placeholder; tidak ada perubahan schema/database/RLS/auth SQL; tidak ada deployment.

- [x] Pengaturan menyediakan layar daftar kontak terblokir dan aksi Buka blokir memakai tabel/policy `blocks` yang sudah ada. Pembuatan blokir baru belum diaktifkan karena policy pengiriman pesan belum menegakkan daftar blokir; tidak akan ditampilkan seolah perlindungan penuh.
- [x] Laporkan Masalah aktif dari drawer dan Pengaturan melalui tabel `reports` dan policy INSERT yang sudah ada.

- [x] Preferensi Tampilkan Bar Tindakan Dengan Keyboard kini berfungsi: saat editor pesan fokus, footer action bar mengikuti pilihan pengguna. Default nonaktif; preferensi disimpan lokal.
- [x] Cache service worker terbaru: v39.
- [ ] CI GitHub Actions untuk commit runtime terbaru belum membuat workflow run; pemeriksaan penuh scripts/check-project.mjs juga belum dapat dijalankan di container karena akses GitHub tidak tersedia. Source/syntax checks yang tersedia lulus, tetapi bukan pengganti CI.

- [x] Preferensi nada dan status izin browser diperjelas; Ping mempertahankan bunyi beep khusus, sedangkan pilihan nada mengatur notifikasi pesan biasa. Cache service worker v40.

- [x] Baris Pengaturan asli yang belum punya padanan backend/API tetap ditampilkan dengan status ketersediaan yang jelas, termasuk ikon koneksi, hapus riwayat, dan Hukum; tidak dibuat seolah-olah aktif. Cache service worker v41.



## Snapshot checklist UI — 18 Desember 2026 (historis; superseded)

Catatan ini dipertahankan untuk jejak perubahan, bukan status implementasi terbaru:
- Profil sendiri dan profil kontak telah dipindahkan ke struktur header ActionBar + Detail/Pembaruan berdasarkan layout APK.
- Composer menggunakan EditText + tombol emotikon; tidak ada tombol Send permanen.
- Footer Back+overflow dan AttachActivity generik pernah diselaraskan dengan layout XML.
- Klaim lama bahwa Invite More/Attach/Send seluruhnya terbukti sebagai isi FooterActionBar DEX **ditarik**. Lihat `UI_FIDELITY_AUDIT_2026-12-18.md` untuk batas bukti menu percakapan.
- Klaim lama bahwa Ping memakai nada sintetis **superseded**: sejak koreksi 19 Desember, Ping masuk memutar `assets/sounds/beep.ogg` yang byte-identik dengan resource APK.
- Cache v42/v50/v51 dan klaim ActionBar CSS/glyph adalah snapshot lama. Status cache terkini v73; cascade akhir menggunakan background ActionBar APK dan Quick Chat bitmap yang sudah diverifikasi.
- Settings masih belum identik dengan struktur APK; Status Musik tetap di-skip sesuai instruksi owner.
- Screenshot native-vs-web, browser runtime Android, dan uji dua akun tetap belum diverifikasi.

## Koreksi keputusan owner dan cleanup runtime — 19 Desember 2026

- [x] Voice Note: hanya placeholder nonaktif; tidak ada `getUserMedia`, `MediaRecorder`, permintaan izin mikrofon, preview, atau upload suara.
- [x] Group Chat: hanya placeholder; form pembuatan grup, pembukaan grup, pengiriman pesan grup, render pesan grup, realtime/history handler, dan query tabel grup dihapus dari `bbm.js`.
- [x] Pengaturan Notifikasi dipisahkan ke layar drill-down tersendiri; kontrol notifikasi, getar, nada dering, Jangan Ganggu, dan permintaan izin browser tetap tersedia.
- [x] Static checker memiliki guard agar kode recorder Voice Note dan handler/database Group Chat tidak kembali.
- [x] GitHub Actions static checks pada commit `278597a396ee5e177a40d3d09c412e9dca9962f2` sukses (syntax, required assets, repository consistency).
- [ ] Uji visual/runtime Android, screenshot native-vs-web, dan uji dua akun masih belum dilakukan.
- [x] Perbaiki cascade `.bbm-update-row`: `background-color` tidak lagi menghapus `background-image` divider APK.
- Cache service worker: v69.
- Batas: hanya branch preview; login/emotikon tetap dibekukan; tidak ada perubahan Supabase/database/schema/RLS/Auth; `main` tidak disentuh.


## Koreksi Ping APK dan tab overflow — 19 Desember 2026

- [x] Tab overflow kiri/kanan sekarang menggunakan bitmap APK asli; tujuh slot navigasi diverifikasi oleh checker.
- [x] Ping message bubble menggunakan `assets/ping/ic_item_message_ping.png` (SHA blob sama dengan drawable APK xhdpi).
- [x] Ping masuk memainkan `assets/sounds/beep.ogg` (SHA blob sama dengan `res/raw/beep.ogg` APK), bukan lagi nada sintetis khusus Ping. Audio element di-unlock pada gesture pertama; kegagalan playback ditangani tanpa menghentikan getar.
- [x] Service worker precache Ping image + beep; cache v71. Static checker memverifikasi path dan keberadaan kedua aset.
- [x] GitHub Actions pada commit `c32d205c857c687f40fa258328bec8daafde8d2d` lulus seluruh job syntax, asset, consistency, dan SQL envelope.
- [ ] Uji visual dan audio langsung di Android/browser nyata, termasuk Ping dua akun, tetap terbuka.
- Catatan lama yang menyebut Ping menggunakan glyph dan audio sintetis khusus sudah superseded oleh implementasi ini. Nada notifikasi pesan biasa masih tetap memakai Web Audio.


## Verifikasi pressed-state overflow kanan — 19 Desember 2026

- [x] Tombol overflow kanan mengikuti selector APK `main_tab_bar_tab_right_background`: `actionbar_highlight.png` di atas dua lapisan `main_tab_bar_tab_overflow_shadow.png`; tidak memakai outline CSS sebagai pengganti.
- [x] Static checker memeriksa aset APK tersebut dan memastikan selector `:active` memakai susunan tiga lapisan serta tidak memakai outline.
- [x] GitHub Actions pada commit `26745ffcb266905c38eb06d9b8ca67a30a0ad9e5` lulus seluruh langkah: JavaScript syntax, required app assets, repository consistency, dan SQL transaction envelope.
- [x] Cloudflare Pages preview deployment berhasil: `https://911dd8d9.bbm-nostalgia-preview.pages.dev`.
- [ ] Sentuhan/visual runtime tetap perlu dikonfirmasi di perangkat Android nyata; CI dan deployment tidak membuktikan pixel-identik.
- Batas tetap: hanya branch preview; `main`, login, emotikon, Supabase/database/schema/RLS/Auth, dan placeholder Voice Note/Group Chat tidak diubah.


## Audit AttachActivity dari APK asli — 19 Desember 2026

- [x] Arsip APK `BBM_apkasli.zip` berhasil dibaca: `classes.dex`, `activity_attach.xml`, `list_item_attach.xml`, dan selector `list_item_default_background.xml` diperiksa langsung.
- [x] DEX mengonfirmasi daftar private AttachActivity: Camera (hanya jika fitur kamera tersedia), Gallery, dan Voice Note. Camera/Gallery memakai `ic_attach_picture`; Voice Note memakai `ic_attach_voicenote`. String Indonesia asli cocok dengan label Camera/Gallery/Voice Note yang sudah ada di web.
- [x] Geometri baris tetap: padding 7dp, ikon 37.5dp pada xhdpi, teks 17sp. Tidak mengubah struktur tiga baris yang sudah disepakati; Voice Note tetap placeholder non-fungsional.
- [x] Divider web sekarang memakai `res/drawable-mdpi/divider_attach_list.png` asli dengan tinggi 2dp; garis CSS 1px buatan dihapus.
- [x] State tekan baris mengikuti selector APK: `holo_blue_light` (#33b5e5), stroke `selection_and_info` (#00a8df), inset bawah 1dp.
- [x] Static checker diperbarui untuk menjaga divider dan pressed-state native. GitHub Actions pada commit `ba7ef09f13b934dd6765ca7d9cdeee25e72f3905` lulus seluruh langkah: syntax, required assets, repository consistency, dan SQL envelope.
- [x] Cloudflare Pages preview deployment sukses: `https://3551dc26.bbm-nostalgia-preview.pages.dev`.
- [ ] Uji sentuh/visual di perangkat Android nyata tetap terbuka; deployment dan CI tidak menggantikan QA visual langsung.
- Batas tetap: hanya branch preview; login, emotikon, Supabase/database/schema/RLS/Auth, `main`, dan placeholder Voice Note/Group Chat tidak diubah.


## Konsistensi font sistem Android — 19 Desember 2026

- [x] `contact-profile.css` dan `settings-screen.css` tidak lagi memaksa Arial; keduanya memakai `Roboto, "Droid Sans", sans-serif`, sesuai sans-serif sistem Android pada APK.
- [x] Layar login/setup sengaja tidak disentuh; pengecualian font di `.bbm-setup-screen` tetap dipertahankan.
- [x] Static checker kini menjaga agar profil kontak dan Settings tidak kembali menimpa font Android dengan Arial.
- [x] GitHub Actions pada commit `ada7761fe4af12d3bc9c1a6350606430bdce54f7` sukses: syntax, required assets, repository consistency, dan SQL envelope.
- [x] Cloudflare Pages preview deployment sukses: `https://698aa413.bbm-nostalgia-preview.pages.dev`.
- [ ] QA visual di Android nyata tetap terbuka.
- Batas tetap: hanya branch preview; login, emotikon, Supabase/database/schema/RLS/Auth, dan `main` tidak diubah.


## Update pemilik dan hasil kerja — 22 Desember 2026

- [x] Bug ReferenceError `startProfileStatusRefresh is not defined` diperbaiki dengan helper refresh status kontak berkala.
- [x] Timer refresh dihentikan pada pergantian akun, jalur `showChats(null)`, dan event Auth `SIGNED_OUT`.
- [x] `scripts/check-project.mjs` memiliki guard agar definisi helper, interval, dan cleanup tidak hilang lagi.
- [x] Parse JavaScript `bbm.js` dan parse checker melalui V8 lulus. Ini bukan browser runtime test.
- [x] Cache service worker dinaikkan dari v71 ke v72 agar runtime/CSS terbaru tidak tertahan cache lama.
- [x] Bug no-op DND diperbaiki: opsi status `Sedang aktif` disembunyikan/dinonaktifkan saat timer DND mati; static checker ditambah.
- [x] Binary XML `activity_settings.xml` APK didekode langsung; terbukti row pertama adalah BlackBerry ID dengan tombol edit, bukan PIN. Mapping label resource belum tersedia sehingga tidak direka.
- [x] Service worker cache dinaikkan ke v73 untuk perubahan Settings.
- [ ] CI pada commit `70b8b83628997277bc997e44db5145ba355158a0` (run `50880616391`) dan `d84bcc5c4a4f1d0ef064210bf8036b6a2bd875cf` (run `50880568379`) berakhir failure dengan `runner_id: 0`, runner kosong, dan tanpa steps. Pemeriksaan kode belum terbukti berjalan; jangan menyimpulkan error aplikasi. Tidak ada tindakan upgrade/billing yang dilakukan.
- [ ] CI terbaru setelah perubahan dokumen (run `50882884032`, commit `831387c9b3c31d20c8aa584346b660fa1a2c4db4`) juga failure sebelum runner/steps tersedia (`runner_id: 0`, 0 steps). Ini tetap infra/runner belum dapat diuji, bukan hasil test source.
- [x] Audit Claude pada `BBM_ORI_AUDIT_PROGRESS.md` ditinjau dan diringkas di `CLAUDE_APK_AUDIT_REVIEW.md`. Temuan Shunt plaintext tidak diterapkan ke web.
- [x] Dokumentasi prioritas owner dan pemetaan asset/cascade stylesheet diperbarui.
- [x] Koreksi audit suara: Ping runtime sudah memakai `beep.ogg` asli yang byte-identik dengan APK; `notification_bbm.wav` belum dipetakan ke event native dan tidak dipasang secara spekulatif.
- [ ] Uji browser nyata untuk bug status refresh setelah login, ganti tab, chat terbuka, pergantian akun, dan logout.
- [ ] Screenshot native APK vs web pada viewport/density/font scale yang sama.
- [ ] Audit dan perbaiki Settings berdasarkan binary XML/resource APK; row PIN di Settings runtime masih berbeda dari row identitas BlackBerry ID pada referensi.
- [ ] Verifikasi logo setup yang dipasang Java pada APK; alias launcher icon ada dan byte-identik, tetapi konteks welcome belum dibuktikan.
- [ ] Audit kontrol ActionBar, composer/footer/secondary menu, chat bubbles, warna, ukuran, state pressed/disabled, dan suara satu per satu.
- [ ] Implementasi dan uji centang biru owner serta auto-friend dua arah + Realtime untuk akun baru.
- [ ] Setelah UI/fungsi selesai: audit keamanan menyeluruh sebelum rilis. Tidak ada deploy sampai disetujui pemilik.

Commit runtime bug fix: `f96dc4fa3e70595f91fff404dbb49ff482a64a9a`, `516d6fb7c47eef3fb851ee56f76c43c34d013eed`, `432d9c5fc6a03368ad35d75829ff2898c9cb9514`.

### Verifikasi CI setelah perbaikan ActionBar — 22 Desember 2026
- [x] Commit `4362f4a570518cf1e33d6aabd53061d1fcb768b7` pada branch preview memicu workflow `BBMate static checks` run #2273 (`51033833493`).
- [x] Job `syntax` selesai dengan conclusion `success`.
- [x] Langkah `Check JavaScript syntax` lulus.
- [x] Langkah `Check required app assets` lulus.
- [x] Langkah `Run repository consistency checks` lulus; false-positive komentar CSS ActionBar sudah tidak terjadi.
- [x] Langkah `Check consolidated SQL transaction envelope` lulus.
- [ ] Browser/device runtime, screenshot parity, dan pengujian dua akun tetap belum dilakukan; CI hijau bukan bukti parity visual atau fungsi end-to-end.

### Klarifikasi audit ulang — 22 Desember 2026
- [x] Dua pemanggilan `startProfileStatusRefresh(user.id)` di `showChats()` bukan duplikasi dalam satu jalur: pemanggilan pertama hanya untuk cabang tanpa teman (`friendIds.length === 0`) yang langsung `return`; pemanggilan kedua hanya tercapai setelah profil/pesan teman berhasil dimuat.
- [ ] Refresh presence dan perpindahan sesi tetap perlu uji browser nyata.
- [x] Verifikasi CI commit `4362f4a570518cf1e33d6aabd53061d1fcb768b7`: workflow run #2273 sukses pada seluruh 7 langkah utama, termasuk syntax, assets, repository consistency, dan SQL transaction envelope.
- [ ] Uji browser/device, screenshot parity, dan end-to-end dua akun tetap belum dilakukan.

### Koreksi font global layar aplikasi — 22 Desember 2026
- [x] Audit cascade menemukan selector .bbm-screen pada phone-frame.css menetapkan Arial dengan specificity lebih tinggi daripada aturan body Roboto; akibatnya sebagian komponen aplikasi yang tidak punya font override mewarisi Arial.
- [x] Perbaiki .app-screen.bbm-screen di bbm-shell.css agar seluruh app shell memakai Roboto, "Droid Sans", sans-serif; login/setup tetap memakai Arial sesuai keputusan freeze.
- [x] Tambahkan static guard pada scripts/check-project.mjs untuk mencegah regresi font app shell.
- [x] Naikkan cache Service Worker dari bbmate-v76 ke bbmate-v77.
- [x] CI run #2284 attempt 2 pada commit kode c5e99a9f405500a0d1625f02759304dcb3df00aa sukses: syntax, assets, repository consistency, dan SQL envelope seluruhnya lulus.
- [ ] Font hasil render dan metrik teks tetap perlu dibandingkan dengan APK pada perangkat/viewport sama.

### Refresh status verifikasi kontak — 22 Desember 2026
- [x] Audit menemukan refresh berkala hanya memperbarui is_verified ketika presence atau status_text berubah; akibatnya badge verifikasi dapat tertinggal jika hanya is_verified yang berubah.
- [x] Perbaiki pembanding agar is_verified ikut menentukan perubahan data kontak dan memicu render ulang.
- [x] Tambahkan static guard untuk memastikan badge diverifikasi ulang secara independen dari presence/status text.
- [x] Naikkan Service Worker ke bbmate-v78 dan selaraskan exact-version guard pada scripts/check-project.mjs.
- [x] CI run #2284 attempt 2 pada commit kode c5e99a9f405500a0d1625f02759304dcb3df00aa sukses setelah exact-version guard diselaraskan ke v78. Run #2283 sebelumnya gagal hanya karena checker masih mengunci v76.
- [ ] Uji perubahan badge pada dua akun/browser nyata masih belum tersedia.

### Audit referensi aset CSS — 22 Desember 2026
- [x] Scan 20 stylesheet yang dipanggil index.html; 41 referensi lokal url(...) ditemukan, seluruh path ada di Git tree branch preview (0 missing).
- [x] Tambahkan pemeriksaan otomatis pada scripts/check-project.mjs untuk menghapus komentar CSS, membaca semua url(...) lokal, menolak path keluar root proyek, dan menggagalkan CI bila aset tidak ditemukan.
- [ ] CI harus lulus pada commit yang memuat guard CSS asset terbaru.

- [x] Perbaiki parser guard CSS setelah run #2289 menunjukkan false-positive: regex menangkap tanda kutip sebagai bagian path; normalisasi kutip tunggal/ganda kini dilakukan sebelum pemeriksaan path.
- [x] CI run #2290 attempt 2 pada commit d6a0d080c7c6f74da21de7f1eb0ff742d398cf7f sukses seluruh langkah, termasuk repository consistency; parser CSS sudah terbukti berjalan tanpa false-positive.

### Koreksi precache stylesheet detail kontak — 22 Desember 2026
- [x] Bandingkan semua stylesheet index.html dengan SHELL_ASSETS: contact-profile.css adalah satu-satunya stylesheet yang belum diprecache.
- [x] Tambahkan contact-profile.css ke Service Worker dan naikkan cache ke bbmate-v79.
- [x] Tambahkan static guard agar seluruh 21 stylesheet dan 2 script lokal yang dirujuk index.html wajib masuk SHELL_ASSETS.
- [x] Verifikasi ulang: 21 stylesheet + 2 script lokal, tidak ada yang tertinggal dari precache.
- [x] CI run #2293 attempt 2 pada commit 4149bb80edc2e3ba93b02870cfc921c5b9c55030 sukses seluruh langkah, termasuk syntax, assets, repository consistency, dan SQL envelope.

### Audit referensi aset JavaScript — 22 Desember 2026
- [x] Scan literal path assets/ di bbm.js: 22 string unik; 20 adalah file konkret yang tersedia, 2 sisanya prefix dinamis yang membentuk path emoticon/attachment.
- [x] Tambahkan static guard untuk memverifikasi semua literal aset konkret dalam bbm.js; prefix dinamis yang memang dirangkai saat runtime dikecualikan.
- [x] CI run #2297 pada commit f5942bf67e76be8df8adb295f734443ad15e5d70 sukses seluruh langkah utama, termasuk repository consistency yang menjalankan guard aset JavaScript.

- [x] Run #2297 memverifikasi guard baru: seluruh literal aset statis bbm.js tersedia; dua prefix dinamis emoticon/attachment dikecualikan sesuai pembentukan path runtime.

### Audit read-only live RLS dan tabel blocks — 22 Desember 2026
- [x] Baca ulang policy live untuk public.messages, public.profiles, public.friendships, public.blocks, dan storage.objects.
- [x] Konfirmasi tabel public.blocks ada di database live dengan kolom blocker_id, blocked_id, created_at; composite primary key dan foreign key ke profiles.id.
- [x] Konfirmasi RLS aktif dan tiga policy ada: Users view own blocks (SELECT), Users block others (INSERT), Users unblock (DELETE).
- [x] Konfirmasi role authenticated tidak memiliki privilege SELECT, INSERT, atau DELETE pada public.blocks melalui information_schema.role_table_grants / has_table_privilege. Policy saja tidak memberi privilege tabel; UI daftar/buka blokir tidak dapat dianggap berfungsi.
- [x] Konfirmasi public.blocks tidak ada di BBMate_ALL_IN_ONE.sql dan tidak tercantum dalam 24 migration lokal; objek live ini belum dapat direproduksi dari fresh-install SQL repo.
- [x] Konfirmasi messages_send_to_contact tidak memeriksa public.blocks; profiles_read_linked dan profile_avatars_read_linked hanya memeriksa friendship.status <> 'blocked', bukan public.blocks.
- [ ] Rekonsiliasi asal-usul tabel blocks dan tambahkan migration yang benar setelah skema live/local dibandingkan.
- [ ] Rancang grant minimum + RLS yang saling konsisten untuk block, pesan, profil, dan avatar; lakukan negative test dua akun.
- **Batas:** seluruh pemeriksaan di atas read-only. Tidak ada grant, policy, table, migration, data, atau backend yang diubah.

- [x] Catat batas desain RLS: policy SELECT blocks hanya memperlihatkan block milik auth.uid(), sehingga subquery policy tidak dapat diasumsikan melihat block arah sebaliknya. Perbaikan harus menjaga privasi dan enforcement dua arah; jangan memberi SELECT luas atau membuat SECURITY DEFINER tanpa desain dan uji khusus.

- [x] Re-scan read-only seluruh base table schema public: tidak ditemukan tabel tanpa RLS dan tidak ditemukan tabel RLS-enabled tanpa policy. Pemeriksaan ini tidak mencakup audit keamanan view/function secara menyeluruh.

- [x] Audit ulang katalog fungsi live: 12 fungsi SECURITY DEFINER di schema public; 9 dapat dieksekusi authenticated, 0 dapat dieksekusi anon, dan 3 hanya trigger/internal. Sebelas menggunakan search_path kosong; mark_message_delivered memakai search_path=public tetapi seluruh tabel dirujuk dengan schema public secara eksplisit.
- [x] Audit katalog view schema public: tidak ditemukan public view.
- [ ] Lanjutkan review body fungsi SECURITY DEFINER satu per satu dan verifikasi grant/revoke setelah rekonsiliasi; jangan menghapus SECURITY DEFINER tanpa memahami kebutuhan RLS/trigger.

- [x] Audit trigger live: hanya satu trigger aktif pada auth.users, yaitu auth_user_profile -> new_profile(); protect_profile_verification aktif pada profiles. handle_new_user() masih ada sebagai fungsi SECURITY DEFINER tetapi tidak terpasang sebagai trigger, jadi tidak terjadi dua insert profil bersamaan pada signup.
- [x] Audit legacy helper: generate_bbm_pin() bukan SECURITY DEFINER dan tidak executable oleh anon/authenticated; handle_new_user() tidak executable oleh anon/authenticated serta tidak terpasang sebagai trigger. Tidak ditemukan jalur RPC publik untuk keduanya.

### Supabase Advisors terbaru — 22 Desember 2026
- [x] Security checks complete: Leaked Password Protection disabled (warning); 9 authenticated-executable SECURITY DEFINER functions (reviewed separately; no anon EXECUTE).
- [x] Performance checks complete: 31 auth_rls_initplan findings; 2 multiple-permissive-policy findings (group_members SELECT, profiles SELECT); 14 unindexed foreign keys; 2 unused indexes.
- [x] Health checks complete with no returned health findings.
- [ ] Performance tuning/index changes ditahan sampai ada workload evidence dan izin backend; jangan menghapus index atau mengubah policy otomatis.

### Rekonsiliasi awal migration ledger live — 22 Desember 2026
- [x] Live ledger berisi 7 entri: friend_lookup_by_email_or_pin, profile_avatars, profile_status_text_permissions, 0021_delivered_and_realtime, group_chat_foreign_keys, group_picture_storage_access, message_type_ping.
- [x] Tujuh nama tersebut cocok dengan migration lokal 0017, 0018, 0020, 0021, 0022, 0023, dan 0024 (nomor 0017/0018/0020 memakai timestamp di live ledger).
- [x] Migration lokal 0019_security_hardening tidak ada sebagai entri ledger, tetapi beberapa efeknya tampak pada live: generate_bbm_pin/trigger helpers tidak executable untuk browser roles dan fungsi exposed memakai search_path kosong, kecuali mark_message_delivered yang ditambahkan belakangan.
- [ ] Riwayat 0001–0016 dan 0019 tetap perlu dicocokkan dengan baseline schema serta bukti penerapan manual sebelum migration berikutnya; jangan menyimpulkan database salah hanya dari jumlah ledger.

### Port FooterActionBar dan secondary menu dari DEX APK — 22 Desember 2026
- [x] Decode DEX ConversationActivity.initMessagingFooterActionBar(): native footer menambah tiga action berurutan Invite More, Attach, Send; setOverflowEnabled(true); memasang listener.
- [x] Decode FooterActionBar.removeAllActions()/addAction()/onClick(): removeAllActions hanya menghapus action dinamis; Back dan Overflow bawaan tetap ada. Footer native adalah Back + Invite More + Attach + Send + Overflow.
- [x] Petakan resource native: invite_more, attach, selector_send_action, back, actionbar_back_divider, ic_tab_actionoverflow_centered, actions_bar. Aset PNG yang dipakai web cocok dengan file APK yang diimpor.
- [x] Footer web sekarang menampilkan Back, divider asli, tiga quick action, dan ikon overflow asli; tombol Aksi buatan dan popup menu non-native dihapus.
- [x] Tombol overflow sekarang membuka/menutup secondary slide menu secara langsung.
- [x] Send footer dan Send di secondary menu mengikuti status composer; tombol nonaktif saat kosong, ikon abu-abu saat nonaktif.
- [x] Secondary menu kini punya 5 baris utama dan End Chat sebagai action bawah terpisah; label Indonesia diselaraskan ke resource APK.
- [x] End Chat ditampilkan untuk private chat dan disembunyikan untuk group; fitur group tetap placeholder.
- [x] Static checker diperbarui untuk memvalidasi FooterActionBar dan posisi End Chat.
- [x] Service Worker dinaikkan ke bbmate-v81.
- [x] GitHub Actions run #2325 pada commit f2c0989231a7383cad6e6ae4e1ec3df9cdd83d92 sukses: syntax, required assets, repository consistency, SQL envelope.
- [ ] Uji screenshot web vs APK pada ukuran viewport sama belum dilakukan.
- [ ] Uji klik Back/Invite/Attach/Send/Overflow dan perubahan status Send di HP masih perlu runtime.
- [ ] Invite More dan End Chat tetap placeholder; belum ada implementasi backend untuk keduanya.
- [ ] Send state web belum mendukung pending attachment seperti native; web saat ini upload attachment melalui alur terpisah.
- [ ] Native shadow 10dp dan threshold gesture belum dibuktikan sama persis.
- [ ] Group-only Leave Chat row tidak dibuat karena fitur group tetap placeholder.

### Voice Note browser recorder — 23 Desember 2026
- [x] Mengaktifkan baris Catatan Suara pada AttachActivity; Camera dan Galeri tetap tersedia, baris non-native Lokasi/Kontak/File tidak ditambahkan.
- [x] Menambahkan layar perekam dengan tombol Rekam, indikator waktu/progress, preview playback, dan scrub timeline.
- [x] Menggunakan `getUserMedia({audio:true})` + `MediaRecorder`; MIME dipilih dari WebM/Opus atau Ogg/Opus yang didukung browser.
- [x] Menambahkan aksi footer Batal, Rekam Ulang, dan Kirim menggunakan ikon PNG dari APK.
- [x] Menggunakan jalur upload lampiran Storage dan tabel messages yang sudah ada; tidak mengubah schema, RLS, Auth, Edge Functions, atau konfigurasi backend.
- [x] Membatasi file rekaman maksimal 10 MB; menolak private chat yang tidak aktif/group placeholder; membersihkan object URL dan menghentikan microphone tracks saat batal/keluar.
- [x] Renderer pesan yang sudah ada mendukung pemutaran audio untuk `attachment_type` berawalan `audio/`.
- [x] Static checker diperbarui agar memverifikasi recorder dan bukan lagi menuntut placeholder disabled.
- [x] Service Worker dinaikkan ke `bbmate-v82`.
- [x] `_headers` kini mengizinkan mikrofon hanya untuk origin aplikasi sendiri; kamera dan geolokasi tetap ditolak, dan browser tetap meminta izin pengguna.
- [x] CSP kini mengizinkan audio preview lokal (`blob:`) dan pemutaran lampiran audio dari Supabase Storage; media eksternal lain tetap dibatasi.
- [x] CI run #2343 pada commit `15476f37d30b7c00005b1350e7c8aac5c5885c05` sukses: syntax, assets, repository consistency, dan SQL envelope.
- [ ] Belum ada uji browser/HP untuk izin mikrofon, rekam, preview, batal, rekam ulang, upload, dan playback dua akun.
- [ ] Browser menghasilkan WebM/Ogg, bukan codec AMR asli BBM; native byte-level codec parity tidak tercapai.
- [ ] Tampilan recorder belum diverifikasi screenshot-parity dengan APK; ukuran/animasi masih perlu uji visual.
