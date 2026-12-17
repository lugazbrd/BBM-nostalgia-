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
**Status: SEBAGIAN — pekerjaan berikutnya; belum boleh ditutup.**
- [x] ZIP APK sumber dikenali; ukuran 13,291,210 byte.
- [x] Paket ekstraksi 1.905 file `res/` dan `assets/` dibandingkan langsung dengan APK; tidak ada file hilang, ekstra, atau berbeda byte.
- [x] Seluruh 1.905 destination path di manifest ditemukan di Git tree branch preview.
- [x] SHA-256 source/destination pada manifest sama pada seluruh 1.905 baris.
- [x] Alias Ping yang diketahui mismatch diganti dengan byte drawable APK dan dibaca ulang untuk memastikan sama.
- [ ] Re-hash independen seluruh 1.905 file repository terhadap ZIP APK sumber.
- [x] Petakan seluruh 130 alias web: 125 exact-byte, 2 konversi bubble nine-patch, dan 3 alias inputbar (1 dipulihkan exact-byte, 2 crop nine-patch mdpi).
- [x] Verifikasi pixel RGBA seluruh konversi nine-patch yang tercatat: dua bubble chat dan dua background inputbar; metadata Android `npTc` memang tidak byte-identik pada konversi browser.
- [x] Pulihkan `assets/inputbar/attach.png` byte-identik dari `drawable-xhdpi/attach.png` (blob SHA identik).
- [x] Persempit kandidat density dua background inputbar ke nine-patch mdpi berdasarkan ukuran konten setelah border 1 px dibuang.
- [x] Verifikasi pixel dua background inputbar terhadap crop konten nine-patch mdpi: ukuran cocok dan seluruh pixel RGBA identik (20×21 dan 22×23).

Rujukan: `APK_ASSET_AUDIT_2026-12-16.md`, `APK_IMPORT_GAPS.md`.

## Tahap 2 — Pemetaan UI dari APK
**Status: SEBAGIAN / audit teknis tersedia; belum ada verifikasi visual menyeluruh.**
- [x] Struktur composer, FooterActionBar, AttachActivity, secondary slide menu, dan jalur native PingMessage telah ditelusuri dalam audit APK.
- [x] Cocokkan ulang shell runtime HEAD: composer input+emoticon; FooterActionBar web (Back/Invite More/Attach/overflow; Send lewat Enter sesuai keputusan owner); layar/list Attach dengan enam opsi; overflow percakapan kini memiliki Ping/Attach/Invite More/Copy Chat.
- [ ] Verifikasi visual/struktur overflow web terhadap secondary slide menu APK. Web kini memiliki empat aksi dengan ikon APK yang tersedia, tetapi bentuk popup, animasi slide, urutan lengkap, dan state native belum terbukti setara.
- [ ] Ekstrak isi `constructAttachListData` untuk memastikan label, ikon, urutan, dan kondisi item AttachActivity native.
- [ ] Verifikasi apakah `ic_camera.png` adalah item AttachActivity native dan bagaimana hubungannya dengan `ic_attach_appointments.png`; seluruh enam ikon yang dipakai web kini terbukti exact-byte dari APK, tetapi daftar native belum terbukti tanpa `constructAttachListData`.
- [x] Decode struktur binary XML `activity_attach.xml`, `list_item_attach.xml`, `view_footer_actionbar.xml`, dan `view_footer_actionbar_item.xml`.
- [x] Decode varian `layout-v17/list_item_attach.xml`: tiga view sama, tetapi memakai resource dimensi dan atribut RTL start/end.
- [ ] Resolve resource ID dimensi/background varian v17; terblokir karena `resources.arsc` / `res/values*/` tidak ada.
- [x] Verifikasi nilai literal baris attachment: padding 7dp; padding ikon 1dp kiri/atas dan 7dp kanan; teks 17sp; margin atas 7dp; satu baris.
- [ ] Resolve resource ID dimens/style/string/drawable untuk tinggi FooterActionBar dan padding item footer. **Terblokir:** `resources.arsc` dan `res/values*/` tidak ada di Git tree branch.
- [x] Petakan enam ikon runtime Attachment ke APK: lima ikon exact-byte xhdpi 75×75; kamera exact-byte mdpi 40×40.
- [x] Catat gap ukuran: native ImageView wrap_content, web CSS memaksa 40×40px; native ListView memakai divider_attach_list, CSS web belum menetapkan divider.
- [x] Temukan dan petakan `divider_attach_list` native untuk ldpi/mdpi/hdpi/xhdpi; Activity memang mereferensikannya dan CSS web belum punya divider eksplisit.
- [ ] Uji/putuskan ukuran ikon dan divider setelah screenshot APK/browser pada density/viewport yang sama.
- [ ] Verifikasi state, ikon, urutan FooterActionBar dan seluruh opsi Attach Activity terhadap APK.
- [x] Audit statis permission `_headers`: geolocation dan microphone dilarang (`geolocation=()`, `microphone=()`), sehingga Location dan Voice Note web terblokir oleh response policy saat ini; Contact Picker bergantung dukungan browser.
- [ ] Uji Camera capture hint, Contact Picker, lokasi, dan mikrofon pada browser target setelah kebijakan/konfigurasi disetujui; jangan ubah `_headers` tanpa otorisasi.
- [ ] Rancang representasi PingMessage web hanya setelah ada kontrak yang disetujui; jangan ubah schema/backend tanpa izin.
- [ ] Selesaikan peta setiap layar aktif ke layout/menu/drawable/string/dimens APK.
- [ ] Pisahkan nilai yang benar-benar terverifikasi dari placeholder/perkiraan CSS.
- [ ] Sediakan screenshot APK dan browser dengan viewport yang sama.

Rujukan: `APK_SOURCE_AUDIT.md`, `HARDCORE_UI_FIDELITY_2013.md`.

## Tahap 3 — Implementasi UI
**Status: SEBAGIAN — implementasi terisolasi dimulai atas permintaan owner 17 Desember 2026; verifikasi browser belum dilakukan.**
- [x] Pulihkan navigasi bawah lima slot BBM; Undangan dan Pembaruan tetap di drawer.
- [x] Tambahkan aksi percakapan Ping, Attach, Invite More, dan Copy Chat pada overflow; gunakan ikon APK yang tersedia. Bentuk menu belum diklaim identik dengan native secondary slide menu.
- [x] Tambahkan Broadcast web dengan pemilihan kontak dan pengiriman pesan pribadi terpisah per penerima; tanpa perubahan schema/database. Retry melewati penerima yang terkonfirmasi berhasil; jika koneksi putus saat request, hasil penerima tersebut harus diperiksa manual sebelum retry.
- [x] Tambahkan ikon Broadcast/Copy Chat dari APK, divider AttachActivity, dan ukuran ikon lampiran mengikuti density sumber (kamera mdpi 40px; ikon xhdpi 37.5px).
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
- Pengecekan tree memastikan file sumber lanjutan (`classes.dex`, `resources.arsc`, `res/values*/dimens.xml`) memang tidak tersedia di branch; jangan menebak hasil dekompilasi. Rincian: `APK_SOURCE_AUDIT.md`.
- [x] Audit gabungan perilaku enam opsi web, alur upload 10 MB, serta permission policy; rincian dan batas adaptasi tercatat di `APK_SOURCE_AUDIT.md`.

- [x] Verifikasi keberadaan dan ukuran PNG `divider_attach_list` untuk empat density APK; rincian SHA/dimensi ada di `APK_SOURCE_AUDIT.md`.

- [x] Periksa layout tambahan `view_quick_action_attachments.xml`, item layout, dan varian v17; ini grid quick-action terpisah dari AttachActivity ListView.
- [ ] Petakan pemanggil/adapter/handler quick-action grid setelah bytecode native tersedia.
- [x] Periksa recursive Git tree lengkap: `resources.arsc`, `public.xml`, `dimens.xml`, `styles.xml`, `colors.xml`, `strings.xml`, dan folder `res/values*/` tidak tersedia.
- [ ] Lakukan screenshot comparison native/web; screenshot dengan viewport dan density sama belum tersedia.


## Keputusan owner — Replikasi composer dan preview attachment (2026-12-17)

- [x] Owner memutuskan tombol Send pada layar dihapus; pengiriman pesan melalui Enter / tombol Kirim keyboard, tanpa tombol Send di footer.
- [x] Owner menyetujui preview attachment sebelum upload: progress bar, ikon file, nama, ukuran, dan tombol batal.
- [ ] Task A: hapus `#sendBtn` dan click handler; pertahankan Enter untuk kirim serta Shift+Enter untuk newline; hapus ketergantungan fungsi send pada elemen tombol.
- [ ] Task B: implementasikan preview attachment sebelum upload dengan progress dan pembatalan upload yang benar-benar membatalkan transfer.
- [ ] Uji pengiriman pesan pribadi dan grup via keyboard; pastikan tidak ada tombol Send di layar.
- [ ] Uji preview file, ukuran 10 MB, progress, batal sebelum/saat upload, cleanup jika metadata gagal, dan pengiriman sukses.
- [ ] Ambil screenshot browser untuk bukti kedua task; jangan klaim selesai sebelum screenshot tersedia.
- [ ] Commit implementasi Task A dan Task B secara terpisah pada `preview/bbm-original-ui-fixes`.
- [ ] Jangan deploy tanpa izin eksplisit.

Rincian bukti, perbandingan, dan batas UNVERIFIED: `AUDIT_TEKNIS_APK_vs_WEB.md`.


### Status implementasi keputusan owner (17 Desember 2026)

- [x] Task A — tombol Send layar dihapus; handler Enter/Shift+Enter dipertahankan. Commit: `f9a70652f513c154b790a35f9c30b4dc2cf9cf6b`.
- [x] Task B — preview file sebelum upload dengan progress XHR dan pembatalan upload. Commit runtime: `5d00767c5b49bec4ca4cb4453a92ff3da23b2949`; commit CSS: `29d7063a8e37e4d7a69f1756dfa107fd68eaf477`.
- [x] Pemeriksaan sintaks statis `bbm.js` lulus dan referensi `sendBtn` sudah nol.
- [ ] Uji browser nyata untuk chat pribadi dan grup via keyboard, Shift+Enter, preview, progress, cancel, batas 10 MB, cleanup, dan upload sukses.
- [ ] Screenshot browser untuk bukti hasil kedua task.
- [ ] CI sukses pada commit terbaru; run terakhir failure dan log tidak tersedia (`BlobNotFound`), penyebab belum diverifikasi.
- [ ] Deployment preview setelah izin eksplisit owner; deployment belum dilakukan.

Status: implementasi kode sudah tercommit; jangan menandai Tahap 3/4 selesai sebelum uji fungsi, screenshot, dan CI berhasil.
Rujukan: `AUDIT_TEKNIS_APK_vs_WEB.md`.
