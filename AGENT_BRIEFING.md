# BBM NOSTALGIA — BRIEFING WAJIB BACA (untuk AI agent manapun: ChatGPT, Copilot, atau lainnya)

> Dokumen ini adalah SUMBER KEBENARAN TERKINI soal project ini. Kalau ada dokumen lain di repo (README.md lama, ROADMAP.md lama) yang isinya beda/bertentangan sama dokumen ini, **ikuti dokumen ini**, bukan yang lama. README.md dan ROADMAP.md di repo akan ditulis ulang supaya sinkron dengan ini.

---

## 1. Apa project ini

**Nama:** BBM Nostalgia
**Author:** Lugas Firdaus (GitHub: lugazbrd)
**Repo:** `lugazbrd/BBM-nostalgia-` (privat)
**Branch kerja aktif:** `preview/bbm-original-ui-fixes` (branch `main` berisi kode lama/legacy, JANGAN dipakai sebagai acuan tampilan, JANGAN ditimpa)

**Tujuan dibuat:** Lugas Firdaus, sebagai fans BBM, menghormati BlackBerry dan tidak mengklaim hak cipta apa pun kecuali ide dan project ini sendiri. BBM Nostalgia adalah usaha menghidupkan kembali BBM original (circa 2013, Android) ke dalam web, untuk tujuan **bernostalgia** — terutama fitur Ping dan emoticon khas BBM. Aplikasi harus bisa dipakai selayaknya BBM asli, TAPI tidak menggunakan server/database/apa pun milik BlackBerry — hanya tampilan, aset, dan fungsinya yang direplikasi. Semua aset visual (gambar, warna, ikon, suara) harus ASLI dari APK BBM 1.0.0.72, bukan karangan/pengganti. Non-komersil, 0 biaya. Donasi boleh kalau ada yang mau kasih.

---

## 2. ATURAN KERAS — TIDAK BOLEH DILANGGAR

1. **0 Rupiah, selamanya.** Jangan pernah sentuh billing di GitHub, Supabase, atau Cloudflare. Jangan tambah metode pembayaran. Jangan upgrade plan apa pun ke berbayar. Semua harus tetap di free tier. Kalau ada kebutuhan yang ternyata butuh biaya, **STOP, laporkan ke user dulu**, jangan dieksekusi sendiri.
2. **Jangan pernah minta/menerima/menyimpan token, API key, atau secret lewat chat.** Kalau butuh akses Cloudflare/GitHub secret, minta user yang tambahkan langsung di dashboard masing-masing — bukan dikirim ke chat AI mana pun.
3. **DILARANG MENGARANG/MENULIS ULANG UI SENDIRI.** Semua tampilan (HTML markup, nama class CSS, warna, layout, bentuk tombol/bubble/ikon) WAJIB diambil dari file referensi yang sudah diekstrak langsung dari APK BBM (lihat bagian 3). Kalau mau bikin versi dinamis (data dari Supabase), BOLEH generate HTML lewat JS, TAPI struktur class CSS dan nama elemen harus PERSIS sama dengan file referensi — bukan versi simplifikasi/buatan sendiri.
4. **Jangan sentuh `main`.** Semua kerjaan di branch `preview/bbm-original-ui-fixes`.
5. **File yang TIDAK BOLEH disentuh sama sekali:** `supabase/`, `config.js`, `_headers`, `.github/`, `scripts/`, `sw.js`, `AUTHOR.md`, `DEPLOY.md`, `DONATIONS.md`, `OWNER_BADGE.md`, `BBM_REFERENCE_AUDIT.md`.
   (Catatan: `ROADMAP.md` TIDAK lagi di daftar ini — boleh ditulis ulang supaya sinkron dengan kondisi terkini, atas izin user.)
6. **Dilarang klaim "selesai" tanpa bukti.** Setiap klaim perbaikan/fitur selesai WAJIB disertai bukti nyata: screenshot hasil render di browser sungguhan (preview live), bukan cuma "lolos syntax check" atau "test passed dengan data mock". Kalau gak ada bukti visual, dianggap BELUM selesai.
7. **Commit terpisah per task/poin**, jangan digabung jadi satu commit raksasa. Laporkan commit hash + ringkasan tiap commit.
8. **Jujur soal progress.** Kalau sebagian gagal/belum sempat/butuh akses yang gak ada, bilang terus terang. Jangan laporkan "semua beres" kalau kenyataannya belum semua diverifikasi.

---

## 3. Sumber kebenaran visual (WAJIB dipakai, jangan diganti versi sendiri)

File referensi UI asli (hasil ekstraksi manual dari APK BBM oleh Claude, sudah diverifikasi warna/teks/dimensinya terhadap `resources.arsc` dan layout XML asli) ada di branch `preview/bbm-original-ui-fixes`, commit awal `001124c` ("Extract BBMate v20 UI assets"). Isinya:

- **CSS komponen** (root folder): `bottom-nav.css`, `chat-bubble.css`, `chat-list.css`, `contact-list.css`, `group-list.css`, `group-profile.css`, `settings-screen.css`, `setup-wizard.css`, `action-bar.css`, `emoticon-picker.css`, `input-bar.css`, `profile.css`, `status-feed.css`, `broadcast.css`, dan lainnya.
- **HTML contoh tiap layar**: `screen-chats.html`, `screen-contacts.html`, `screen-groups.html`, `screen-conversation.html`, `screen-settings.html`, `screen-setup.html`, `screen-profile.html`, dll — ini acuan STRUKTUR & CLASS, isi datanya contoh/dummy (boleh diganti data Supabase, strukturnya jangan).
- **Assets** (`assets/`): 73 PNG emoticon asli (`assets/emoticons/emoticon_0x01.png` dst, format hex, ada yang nomornya loncat — itu normal, bukan error), ikon tab bottom nav asli (`assets/tabicons/ic_tab_*.png`), ikon action bar, logo BBM asli (`assets/settings/bbm_logo.png`), suara ping asli (`assets/sounds/beep.ogg`), suara notifikasi (`assets/sounds/notification_bbm.wav` — belum dipasang ke screen manapun).

**Kalau butuh verifikasi sebuah warna/teks/dimensi tertentu benar-benar asli dari APK**, itu kerjaan yang sudah dilakukan Claude dengan metode decode `resources.arsc`/XML — jangan nebak-nebak sendiri, tanyakan ke user untuk diteruskan ke Claude kalau perlu verifikasi tambahan.

---

## 4. Bug yang MASIH ADA di preview live per 14 Des 2026 (jangan diklaim selesai lagi sebelum beneran dicek)

Preview live: diperbarui tiap kali ada commit baru ke branch preview (cek Cloudflare Pages dashboard untuk URL deployment terbaru).

1. **Emoticon picker salah total** — masih pakai emoji Android/Unicode bawaan sistem (bulat kuning), BUKAN 73 PNG asli dari `assets/emoticons/`.
2. **AutoText tidak jalan** — kode seperti `[bbm:0x05]` tetap tampil sebagai teks mentah di composer maupun bubble chat, harusnya otomatis jadi `<img>` PNG emoticon.
3. **Branding lama masih ada di data** — profil default/status masih berisi teks "Hey there! I am using BBM Rewind." — ini harus dihapus dari sumber data (seed/default value), bukan disembunyikan di tampilan doang.
4. **Tombol emoticon picker kekecilan & ketumpuk** dengan tombol attach/lampiran di composer bar.
5. **Tampilan umum (bottom nav icon, tombol, bubble chat) belum mirip BBM original 2013 Android** — kemungkinan karena poin 3 di bagian Aturan Keras dilanggar (UI ditulis ulang sendiri, bukan pakai file referensi asli).
6. Tab Kontak/Grup/Pembaruan/Undangan — status terakhir diklaim sudah pakai komponen asli, TAPI belum diverifikasi visual langsung oleh user, jangan dianggap pasti benar sebelum ada screenshot.

---

## 5. Pembagian kerja

- **Commit/edit kode ke repo** → dikerjakan oleh AI coding agent (Copilot atau ChatGPT, siapa pun yang sedang ditugaskan user).
- **Audit/baca-baca repo tanpa ubah apa pun** → boleh ChatGPT.
- **Verifikasi aset asli dari APK, cross-check Supabase, dan dokumentasi project** → Claude.
- **Token/secret, approve GitHub Actions, setting Cloudflare/dashboard apa pun** → HARUS user sendiri, tidak boleh AI mana pun.

---

*Dokumen ini dibuat 15 Des 2026 untuk menyelaraskan semua AI yang mengerjakan project ini, setelah ditemukan berulang kali klaim "selesai" yang ternyata tidak sesuai kenyataan di preview live.*
