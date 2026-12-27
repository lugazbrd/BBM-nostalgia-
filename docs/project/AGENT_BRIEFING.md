# Instruksi Agent — BBM Nostalgia Web

**Baca `../../PROJECT_SOURCE_OF_TRUTH.md` dan `../../PROGRESS_CHECKLIST.md` sebelum menyentuh kode.** Dokumen ini adalah ringkasan kerja aktif, bukan pengganti bukti APK.

## Aturan wajib
- Kerja hanya pada branch `preview/bbm-original-ui-fixes`; jangan sentuh `main`.
- Jangan merge, release, atau deploy production. Production deployments tetap dinonaktifkan.
- Target proyek adalah **web browser BBM Nostalgia**, bukan APK. Jangan pivot ke build APK.
- Modal wajib Rp0: jangan aktifkan billing, upgrade paket, layanan berbayar, atau resource berbayar.
- Jangan ubah Supabase schema, data, RLS, Auth, Storage, Edge Function, secrets, atau konfigurasi backend pada pass UI/fungsi tanpa audit dan izin terpisah.
- Login dan flow auth yang sudah disetujui jangan dirombak. Emotikon jangan di-redesign. Grup tetap placeholder, tidak boleh diberi CRUD/chat/invite atau fungsi palsu.
- Gunakan aset asli APK jika path, density, hash, dan konteks penggunaannya sudah diverifikasi. Jangan menggambar ulang aset yang tepat sudah tersedia.
- Jangan mengarang warna, ukuran, label, posisi, fungsi, atau pemetaan aset. Tulis **BELUM DIVERIFIKASI** bila bukti belum cukup.
- Bedakan: file sumber APK, alias web, pemakaian runtime, perilaku fungsi, dan kesetaraan visual. Tidak ada klaim pixel-perfect tanpa screenshot pembanding.
- Perubahan kecil dan terisolasi; satu task satu commit. Catat commit SHA dan tes yang benar-benar dilakukan.

## Urutan kerja pemilik
1. Audit APK asli secara teliti: layout XML, DEX, resource, drawable, selector, font, warna, ukuran, suara.
2. Bandingkan dengan runtime web dan perbaiki UI/penempatan/warna/aset/fungsi profil, PIN, chat, emotikon, serta Pengaturan hanya berdasarkan bukti.
3. Selesaikan fungsi utama yang diminta: centang biru khusus owner dan auto-friend dua arah real-time untuk akun baru. Perlu identitas owner yang terverifikasi dan audit backend sebelum implementasi.
4. Setelah UI/fungsi selesai, baru audit keamanan penuh.
5. Jangan rilis/deploy production sebelum seluruh audit, pengujian, dan persetujuan owner.

## Status kerja terverifikasi — 22 Desember 2026
- Provenance 1.905 resource mentah APK terhadap Git tree telah dinyatakan selesai dalam audit aset. Itu **tidak** membuktikan semua file dipakai pada layar yang tepat.
- UI fidelity masih **SEBAGIAN**; screenshot APK dan web pada viewport/density yang sama belum ada.
- Composer web menempatkan input pesan sebelum tombol emotikon, sesuai urutan `activity_conversation.xml`; tidak ada tombol Send permanen.
- Alias aset yang telah diverifikasi mencakup ActionBar background, Quick Chat, launcher logo, tombol emotikon, ikon Ping, ikon Attachment, dan suara Ping. Gunakan cascade CSS akhir, bukan membaca satu stylesheet saja.
- Suara Ping runtime memakai `assets/sounds/beep.ogg` yang byte-identik dengan resource APK. Suara pesan biasa masih memakai Web Audio; `notification_bbm.wav` belum dipetakan ke event native.
- `activity_settings.xml` binary XML sudah didekode. Row pertama adalah identitas BlackBerry ID dengan dua TextView dan tombol edit; web saat ini menampilkan PIN + Salin PIN pada posisi itu. String resource table belum tersedia untuk memetakan semua label secara tepat, jadi jangan mengarang padanannya.
- Bug pemuatan Obrolan `startProfileStatusRefresh is not defined` sudah diberi helper refresh dan cleanup sesi. Parse JavaScript lulus; browser test masih pending.
- Bug pilihan DND no-op diperbaiki: opsi status `Sedang aktif` disembunyikan/dinonaktifkan ketika timer DND tidak berjalan. Static guard ditambahkan.
- Owner badge dan auto-friend dua arah real-time **BELUM SELESAI** pada runtime. Jangan klaim aktif dan jangan ubah database sebelum identitas owner, policy, dan alur aman terverifikasi.
- Audit Claude tentang Shunt/native transport diringkas di `../audits/CLAUDE_APK_AUDIT_REVIEW.md`. Temuan itu bukan instruksi membangun APK atau mengekspos TCP plaintext ke browser.
- Parse V8 untuk `bbm.js` dan `scripts/check-project.mjs` lulus. GitHub Actions masih gagal sebelum runner menjalankan step (runner_id 0, tanpa steps); ini bukan bukti source test gagal atau lulus.
- Service worker cache saat ini v73. Uji browser nyata dan deployment preview setelah commit terbaru belum dikonfirmasi.

## Dokumen wajib
1. `../../PROJECT_SOURCE_OF_TRUTH.md`
2. `../../PROGRESS_CHECKLIST.md`
3. `../audits/UI_FIDELITY_AUDIT_2026-12-18.md`
4. `../audits/APK_SOURCE_AUDIT.md`
5. `../audits/APK_ASSET_AUDIT_2026-12-16.md`
6. `../audits/CLAUDE_APK_AUDIT_REVIEW.md`

Dokumen `bbmate-ui-README.md` dan `bbmate-ui-INSTRUKSI_UNTUK_CHATGPT.md` adalah catatan paket lama, bukan instruksi aktif.
