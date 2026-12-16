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
- [ ] Re-hash independen seluruh 1.905 file repository terhadap APK sumber (arsip APK sumber harus tersedia di sesi kerja).
- [x] Cocokkan 125 dari 130 alias web dengan sumber APK melalui Git blob SHA identik.
- [x] Catat dua konversi nine-patch browser sebagai konversi, bukan salinan byte-identik.
- [x] Identifikasi struktur PNG invalid pada alias `assets/inputbar/attach.png`; kandidat sumber xhdpi cocok dimensi/format, tetapi file belum diperbaiki.
- [x] Persempit kandidat density dua background inputbar ke nine-patch mdpi berdasarkan ukuran konten setelah border 1 px dibuang.
- [ ] Verifikasi pixel hasil konversi dua background inputbar terhadap isi nine-patch mdpi.
- [ ] Pulihkan `assets/inputbar/attach.png` dari sumber xhdpi setelah jalur update binary yang aman tersedia.
- [ ] Re-hash independen seluruh 1.905 file repository terhadap APK sumber.
- [ ] Selesaikan verifikasi visual/pixel untuk alias hasil konversi.

Rujukan: `APK_ASSET_AUDIT_2026-12-16.md`, `APK_IMPORT_GAPS.md`.

## Tahap 2 — Pemetaan UI dari APK
**Status: SEBAGIAN / audit teknis tersedia; belum ada verifikasi visual menyeluruh.**
- [x] Struktur composer, FooterActionBar, AttachActivity, secondary slide menu, dan jalur native PingMessage telah ditelusuri dalam audit APK.
- [ ] Selesaikan peta setiap layar aktif ke layout/menu/drawable/string/dimens APK.
- [ ] Pisahkan nilai yang benar-benar terverifikasi dari placeholder/perkiraan CSS.
- [ ] Sediakan screenshot APK dan browser dengan viewport yang sama.

Rujukan: `APK_SOURCE_AUDIT.md`, `HARDCORE_UI_FIDELITY_2013.md`.

## Tahap 3 — Implementasi UI
**Status: BELUM DIMULAI pada putaran dokumentasi ini.**
- [ ] Tidak ada implementasi yang diizinkan hanya berdasarkan dugaan.
- [ ] Login/emotikon tetap dibekukan.
- [ ] Grup tetap placeholder.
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
- Run `BBMate static checks` pada commit dokumentasi `bbd4ac38b6af67e5a12c89ca875fb4c2feec5af2` (run `49821112313`, job `syntax`) berstatus **failure**. Log/steps tidak tersedia; penyebab **BELUM DIVERIFIKASI**. Mismatch `bbmate-v33` vs `bbmate-v34` adalah temuan lama, belum terbukti sebagai penyebab run ini. Jangan klaim CI hijau sebelum ada run sukses pada commit terbaru.
- Tidak ada perubahan kode aplikasi, database, login, emotikon, grup, `main`, atau deployment dalam task dokumentasi ini.
