# Instruksi Agent — BBM Nostalgia

**Baca `PROJECT_SOURCE_OF_TRUTH.md` terlebih dahulu.** Dokumen tersebut adalah satu-satunya sumber aturan dan status proyek yang berlaku.

## Aturan inti
- Kerja hanya di `preview/bbm-original-ui-fixes`; jangan sentuh `main`.
- Jangan merge/rebase/force-push atau deploy tanpa izin eksplisit.
- Jangan ubah database/Supabase, migrasi, RLS, konfigurasi, secret, workflow CI, atau data ketika tugasnya audit/dokumentasi.
- Login dan emotikon sudah disetujui pemilik: **freeze, jangan diutak-atik**.
- Grup hanya placeholder: jangan aktifkan CRUD, chat, invite, atau layar info grup.
- Jangan mengarang aset, layout, warna, ukuran, ikon, atau perilaku. Semua klaim "asli" harus menunjuk bukti APK.
- Pisahkan status aset sumber, salinan repo, pemakaian runtime, dan verifikasi visual/fungsi.
- Unknown harus ditulis **BELUM DIVERIFIKASI**.
- Jangan klaim selesai hanya karena file ada atau CI statis lulus.
- Perubahan kecil dan terisolasi; satu task satu commit. Laporkan SHA dan bukti.

## Fokus kerja saat ini
Tahap 0 (pembersihan dokumentasi) selesai untuk dokumen yang tercantum di indeks `PROJECT_SOURCE_OF_TRUTH.md`.

Tahap 1 masih terbuka hanya untuk re-hash independen 1.905 file terhadap ZIP sumber. Pemetaan 130 alias dan pemeriksaan pixel konversi sudah tercatat selesai. Tahap 2 kini SEBAGIAN: struktur APK dan snapshot runtime HEAD telah dicocokkan; lanjutkan audit dokumentasi fidelity FooterActionBar, secondary menu, dan AttachActivity. Jangan mengubah runtime atau backend secara spekulatif. Jangan mengubah schema/Supabase. Ping web saat ini belum setara terbukti dengan native PingMessage. Re-hash aset tetap memerlukan arsip ZIP sumber yang dapat diakses; jangan klaim selesai tanpa itu.

## Dokumen yang wajib dibaca
1. `PROJECT_SOURCE_OF_TRUTH.md` — aturan, keputusan pemilik, status, urutan.
2. `PROGRESS_CHECKLIST.md` — status aktual.
3. `ROADMAP.md` — urutan kerja.
4. `APK_ASSET_AUDIT_2026-12-16.md` — bukti aset dan gap.
5. `APK_SOURCE_AUDIT.md` — bukti teknis layout/menu/bytecode APK.

Dokumen `bbmate-ui-README.md` dan `bbmate-ui-INSTRUKSI_UNTUK_CHATGPT.md` adalah catatan paket lama, bukan instruksi aktif. Jangan mengikuti task list lama di dalamnya.


### Update audit Attachment — 17 Desember 2026
Arsip APK sumber di Library memuat `classes.dex` meskipun DEX tidak ada di Git tree. Audit awal menemukan `AttachActivity.constructAttachListData()` dengan empat lokasi konstruksi `AttachItem`; Camera ditambahkan hanya jika perangkat melaporkan fitur kamera. Handler eksplisit mencatat Camera, Gallery/Picture, dan Voice Note. Jangan menyatakan enam row web sama dengan daftar native. Selesaikan pemetaan resource ID label/ikon, row keempat, dan cabang handler sebelum mengubah urutan/label UI.
