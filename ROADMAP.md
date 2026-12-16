# Roadmap BBM Nostalgia

Status dan aturan proyek yang mengikat berada di [PROJECT_SOURCE_OF_TRUTH.md](PROJECT_SOURCE_OF_TRUTH.md). Checklist status rinci berada di [PROGRESS_CHECKLIST.md](PROGRESS_CHECKLIST.md).

## Urutan kerja yang berlaku

### Tahap 0 — Dokumentasi dan tata kelola
**STATUS: SELESAI untuk cakupan dokumen yang tercantum di indeks sumber kebenaran.**

- Satu dokumen sumber kebenaran.
- Instruksi agent disederhanakan.
- README, roadmap, dan checklist diselaraskan.
- Dokumen lama diberi label historis/legacy agar tidak membingungkan.
- Pemeriksaan konsistensi akhir selesai; status checklist, roadmap, dan fokus briefing agent diselaraskan.

### Tahap 1 — Audit provenance aset APK
**STATUS: BERIKUTNYA / SEBAGIAN — belum selesai.**

- Re-hash independen seluruh 1.905 file `assets/original-apk/` terhadap APK sumber.
- Cocokkan setiap alias web di luar folder arsip ke path sumber APK.
- Pastikan density/variant yang digunakan tepat.
- Dokumentasikan konversi browser yang memang perlu, misalnya nine-patch ke PNG web.
- Jangan mengubah kode UI selama audit provenance.

Rujukan: [APK_ASSET_AUDIT_2026-12-16.md](APK_ASSET_AUDIT_2026-12-16.md) dan [APK_IMPORT_GAPS.md](APK_IMPORT_GAPS.md).

### Tahap 2 — Pemetaan UI APK
**Belum dimulai sebagai tahap implementasi.**

- Petakan layout, menu, selector, drawable, string, dimensi, dan event dari APK.
- Catat bukti dan ketidakpastian.
- Jangan menggunakan demo HTML lama sebagai bukti struktur native.
- Jangan mengarang markup atau CSS untuk mengisi bagian yang belum diketahui.

Rujukan teknis: [APK_SOURCE_AUDIT.md](APK_SOURCE_AUDIT.md).

### Tahap 3 — Implementasi terisolasi
Hanya setelah sumber dan target UI terbukti serta pemilik memberi instruksi untuk melanjutkan. Jangan menyentuh login/emotikon yang dibekukan. Grup tetap placeholder.

### Tahap 4 — Verifikasi visual dan fungsi
- Screenshot APK dan browser pada ukuran layar yang sama.
- Periksa ukuran, warna, posisi, aset, state, dan interaksi.
- Uji perilaku nyata; pemeriksaan statis/CI saja tidak cukup.
- Catat semua perbedaan adaptasi web.

### Tahap 5 — Rilis
ZIP final/deployment hanya setelah gerbang sebelumnya lulus dan pemilik memberi izin eksplisit.

## Keputusan tetap
- Branch kerja: `preview/bbm-original-ui-fixes`.
- `main` tidak disentuh.
- Login dan emotikon: freeze.
- Grup: placeholder saja.
- Tidak ada merge, rebase, deploy, atau perubahan database tanpa izin.
- Target biaya Rp0.
