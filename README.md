# BBM Nostalgia

BBM Nostalgia adalah proyek port web messenger yang berusaha mereproduksi BBM Android klasik berdasarkan APK sumber yang diberikan. Proyek independen dan tidak berafiliasi dengan BlackBerry.

## Status proyek

**Belum final dan belum siap rilis.** Pengerjaan aktif berada di branch `preview/bbm-original-ui-fixes`. Branch `main` tidak boleh disentuh.

Login dan emotikon sudah disetujui pemilik dan dibekukan. Fitur grup tetap placeholder. Audit aset dan pemetaan UI APK masih berlangsung. Jangan menganggap file aset yang sudah ada otomatis sudah digunakan atau tampil akurat di browser.

## Mulai membaca dokumentasi

- **[PROJECT_SOURCE_OF_TRUTH.md](PROJECT_SOURCE_OF_TRUTH.md)** — aturan kerja, keputusan pemilik, status teknis, dan urutan kerja. Ini dokumen utama.
- [AGENT_BRIEFING.md](AGENT_BRIEFING.md) — instruksi singkat untuk AI/coding agent.
- [PROGRESS_CHECKLIST.md](PROGRESS_CHECKLIST.md) — status setiap gerbang.
- [ROADMAP.md](ROADMAP.md) — urutan tahap pengerjaan.
- [APK_ASSET_AUDIT_2026-12-16.md](APK_ASSET_AUDIT_2026-12-16.md) — inventaris aset dan hasil pemeriksaan.
- [APK_IMPORT_GAPS.md](APK_IMPORT_GAPS.md) — daftar kekurangan import.
- [APK_SOURCE_AUDIT.md](APK_SOURCE_AUDIT.md) — bukti teknis dari layout/menu/bytecode APK.
- [UI_FIDELITY_AUDIT_2026-12-18.md](UI_FIDELITY_AUDIT_2026-12-18.md) — perbandingan UI APK vs web dan gap yang masih terbuka.
- [CLAUDE_APK_AUDIT_REVIEW.md](CLAUDE_APK_AUDIT_REVIEW.md) — review audit transport/Shunt dari Claude; bukan instruksi membangun APK.
- [DEPLOY.md](DEPLOY.md) — catatan deployment; deployment tetap memerlukan izin pemilik.

Dokumen UI lama diberi label **LEGACY** dan tidak boleh digunakan sebagai instruksi status runtime saat ini.

## Prinsip porting

1. Aset, layout, warna, ukuran, ikon, suara, dan perilaku harus ditelusuri ke APK.
2. Jangan membuat substitusi atau mengklaim kesesuaian tanpa bukti.
3. Adaptasi web untuk auth/backend/security harus dicatat sebagai adaptasi platform.
4. Bedakan aset yang ada di APK, tersalin ke repository, digunakan runtime, dan lolos verifikasi visual/fungsi.
5. Login dan emotikon tetap dibekukan; grup tetap placeholder.

## Pengembang dan biaya

- Pengembang: Lugas Firdaus.
- Donasi opsional: [Saweria](https://saweria.co/Lugas).
- Target biaya operasional: Rp0. Jangan mengaktifkan billing atau layanan berbayar.
- Aset dan merek BBM merupakan milik pemegang haknya; proyek ini independen dan tidak mengklaim kepemilikan atasnya.
