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

Fokus berikutnya adalah Tahap 1: audit provenance aset di `APK_ASSET_AUDIT_2026-12-16.md`. Re-hash independen seluruh 1.905 file memerlukan arsip APK sumber yang dapat diakses pada sesi kerja. Jika arsip tidak tersedia, jangan mengklaim verifikasi; lanjutkan hanya pada pemeriksaan yang bisa dibuktikan dari repository dan catat hambatannya. Jangan lompat ke implementasi UI sebelum audit aset selesai dan pemilik meminta lanjut.

## Dokumen yang wajib dibaca
1. `PROJECT_SOURCE_OF_TRUTH.md` — aturan, keputusan pemilik, status, urutan.
2. `PROGRESS_CHECKLIST.md` — status aktual.
3. `ROADMAP.md` — urutan kerja.
4. `APK_ASSET_AUDIT_2026-12-16.md` — bukti aset dan gap.
5. `APK_SOURCE_AUDIT.md` — bukti teknis layout/menu/bytecode APK.

Dokumen `bbmate-ui-README.md` dan `bbmate-ui-INSTRUKSI_UNTUK_CHATGPT.md` adalah catatan paket lama, bukan instruksi aktif. Jangan mengikuti task list lama di dalamnya.
