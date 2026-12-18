# Instruksi Agent — BBM Nostalgia

**Baca `PROJECT_SOURCE_OF_TRUTH.md` terlebih dahulu.** Dokumen tersebut adalah satu-satunya sumber aturan dan status proyek yang berlaku.

## Aturan inti
- Kerja hanya di `preview/bbm-original-ui-fixes`; jangan sentuh `main`.
- Jangan merge/rebase/force-push atau deploy tanpa izin eksplisit.
- Jangan ubah database/Supabase, migrasi, RLS, konfigurasi, secret, workflow CI, atau data ketika tugasnya audit/dokumentasi.
- Login dan emotikon awalnya dibekukan. Pada 18 Desember 2026 pemilik memberi izin terbatas untuk memulihkan login yang rusak (adapter penyimpanan sesi, handler sign-in, dan pemulihan password). Pertahankan UI/flow login yang sudah disetujui; jangan redesign atau mengubah Supabase Auth/backend. Emotikon tetap dibekukan.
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
DEX APK membuktikan AttachActivity percakapan pribadi memiliki Camera (kondisional pada fitur perangkat), Gallery, dan Voice Note. Mode conference hanya Voice Note. Camera dan Gallery memakai `ic_attach_picture`; Voice Note memakai `ic_attach_voicenote`. Runtime preview telah diselaraskan. Location, Contacts, dan File bukan row AttachActivity native; asetnya tetap di arsip APK.


### Update implementasi fungsi — 18 Desember 2026
Runtime preview kini juga memiliki inbox pesan masuk (bukan Ping saja), indikator Sent/D/R dengan kolom yang sudah ada, aksi Send aktif pada menu percakapan, pengaturan notifikasi/getar/nada/Jangan Ganggu yang tersimpan lokal, serta Voice Note berbasis MediaRecorder dan upload lampiran. Lihat addendum terbaru di `PROJECT_SOURCE_OF_TRUTH.md`, `ROADMAP.md`, dan `PROGRESS_CHECKLIST.md`. Uji browser nyata dan dua akun tetap belum diverifikasi. Notifikasi browser tidak memakai Web Push; fitur yang tidak didukung Settings tetap ditandai, bukan disimulasikan.

- [x] Preferensi Tampilkan Bar Tindakan Dengan Keyboard kini berfungsi: saat editor pesan fokus, footer action bar mengikuti pilihan pengguna. Default nonaktif; preferensi disimpan lokal.
- [x] Cache service worker terbaru: v39.
- [ ] CI GitHub Actions untuk commit runtime terbaru belum membuat workflow run; pemeriksaan penuh scripts/check-project.mjs juga belum dapat dijalankan di container karena akses GitHub tidak tersedia. Source/syntax checks yang tersedia lulus, tetapi bukan pengganti CI.

- [x] Preferensi nada dan status izin browser diperjelas; Ping mempertahankan bunyi beep khusus, sedangkan pilihan nada mengatur notifikasi pesan biasa. Cache service worker v40.

- [x] Baris Pengaturan asli yang belum punya padanan backend/API tetap ditampilkan dengan status ketersediaan yang jelas, termasuk ikon koneksi, hapus riwayat, dan Hukum; tidak dibuat seolah-olah aktif. Cache service worker v41.


### Latest APK UI re-audit — 18 December 2026
Read `UI_FIDELITY_AUDIT_2026-12-18.md` before making UI changes. Latest code now aligns own/contact profile header placement and Detail/Updates structure, and Ping plays a synthesized Web Audio tone in an open conversation after browser audio unlock. Ping remains a web-specific `message_type='ping'`, not native BBM DS PingMessage. Status Musik is explicitly skipped by owner. Remaining major visual gap: Settings page structure and exact non-chat overflow menu contents. Profile/contact/settings screens now show the generic Back + overflow footer. ConversationActivity dynamically populates Invite More/Attach/Send + overflow; composer has no Send button. AttachActivity retains generic Back + overflow. Do not claim pixel parity; no paired screenshots/browser test exist. No test Auth account has been created: available Supabase connector has no Auth Admin create-user operation, and direct SQL writes to auth.users are not acceptable. Keep all work in preview branch, Cloudflare Pages preview auto-deploys on branch pushes (latest preview success `https://f4d7e7d8.bbm-nostalgia-preview.pages.dev`); production deployments are disabled. No database/auth changes, no merge/main.


### Latest profile/settings navigation update — 18 December 2026
Own profile, contact profile, Settings and blocked contacts now show the generic Back + overflow footer. The footer Back dispatches to the active screen's return callback. Conversation retains the DEX-dynamic Invite More/Attach/Send + overflow footer; AttachActivity uses generic Back + overflow. Web Audio unlock is installed before `start()`, so the first login gesture can unlock synthetic Ping tone. Profile/settings overflow remains disabled pending exact menu mapping. Settings content is still not native-identical; Music Status is skipped by owner. Service worker cache v51. No test Auth account or real-browser test has been completed.

- [x] Footer Back/overflow and Invite More/Attach/Send iconography now use CSS/glyph recreations; no new original APK image/sound files are referenced by these changes. Cache service worker v50.

- [x] ActionBar background direka ulang dengan CSS gradient `#0074BC → #0D8DC6`; quick-chat/back/busy controls memakai CSS/glyph, bukan gambar asli APK. Cache service worker v51.
