> **SUPERSEDED / JANGAN IKUTI SEBAGAI INSTRUKSI AKTIF.**  
> Instruksi ini berasal dari paket/repository lama dan memuat rute, migrasi, nama tabel, prioritas fitur, serta asumsi yang sudah tidak berlaku. Jangan menjalankan task list di bawah, jangan mengikuti referensi repo lama, dan jangan mengubah database. Baca `PROJECT_SOURCE_OF_TRUTH.md` serta `AGENT_BRIEFING.md` untuk instruksi yang berlaku.

# Instruksi Integrasi BBM Nostalgia — untuk ChatGPT

Proyek: **BBM Nostalgia** (author: Lugas Firdaus). Web messenger nostalgia
BBM Android 2013, non-komersil, 0 rupiah. Semua aset visual (ikon, warna,
HTML/CSS, suara) di zip ini **asli dari APK BBM**, sudah diverifikasi
manual dari resources.arsc/layout APK — JANGAN diubah styling/warnanya
tanpa alasan kuat. Backend (database/hosting) **bukan** milik BBM —
pakai Supabase + Cloudflare milik sendiri (repo: lugazbrd/bbm-rewind).

## Apa isi zip ini
- File `*.css` = komponen UI lepas (chat bubble, action bar, dll)
- File `screen-*.html` = contoh full-screen SUDAH JADI per fitur (chat,
  conversation, contacts, profile, broadcast, groups, settings, setup
  wizard) — pakai sebagai REFERENSI STRUKTUR, bukan ditaruh apa adanya
- Folder `assets/` = semua gambar/ikon/suara asli (termasuk
  `assets/sounds/beep.ogg` = suara PING asli)
- `README.md` = dokumentasi lengkap, sumber tiap komponen, mana yang
  terverifikasi 100% vs masih approximation

## TUGAS CHATGPT SEKARANG (urutan)
1. **Jangan ubah struktur Supabase yang sudah ada** (migrasi 0001–0021).
   Cek dulu tabel yang ada sebelum nambah apapun.
2. Pasang file CSS & assets ke struktur project yang ada di repo
   `lugazbrd/bbm-rewind`.
3. Pecah tiap `screen-*.html` jadi halaman/route di app (atau komponen,
   tergantung stack yang dipakai project ini).
4. Ganti data hardcode (nama kontak, pesan contoh, dll) di
   `screen-*.html` dengan data dinamis dari Supabase.
5. **PENTING — fungsi yang harus benar-benar jalan (bukan cuma tampilan):**
   - Kirim/terima pesan chat → tabel `messages` + Supabase Realtime
   - PING → insert row + Realtime + putar `assets/sounds/beep.ogg` di
     penerima (lihat contoh JS di `screen-conversation.html`, fungsi
     `kirimPing()` — baru simulasi lokal, perlu disambung Realtime)
   - Emoticon → kirim sebagai teks/kode, picker UI sudah ada di
     `emoticon-picker.css`
   - Ganti foto profil (PP) → upload ke Supabase Storage, bukan base64
   - Bikin/liat status → tabel `statuses`
   - Tambah kontak via PIN → cek tabel `contacts`/`users` by PIN
   - Broadcast → kirim ke banyak kontak sekaligus
6. Kalau tabel yang dibutuhkan belum ada di migrasi, bikin migrasi baru
   (jangan edit migrasi lama yang sudah jalan).
7. Update `PROGRESS.md` tiap tahap selesai — jangan klaim selesai kalau
   belum benar-benar jalan & ketest.

## Roadmap singkat
| Fase | Target |
|---|---|
| 1 | Pasang semua UI (CSS+HTML) ke repo, routing dasar jalan |
| 2 | Auth sederhana pakai PIN (bukan OAuth ribet) |
| 3 | Chat 1-on-1 realtime (kirim/terima/notif) |
| 4 | PING + suara, status, ganti PP |
| 5 | Kontak (tambah via PIN, list, search) |
| 6 | Grup + Broadcast |
| 7 | Polish, testing, deploy ke Cloudflare |

## Yang TIDAK perlu dikerjakan (sudah disepakati, skip)
Setup wizard error/loading, barcode scanner, admin BES, legal/report
problem — layar teknis BlackBerry yang gak relevan buat web nostalgia.

## Prinsip yang harus dipegang terus
1. Semua aset visual wajib asli BBM (sudah dipenuhi di paket ini)
2. Tidak boleh pakai server/database/infra BBM dalam bentuk apapun
3. Aplikasi harus BENERAN berfungsi, bukan cuma tampilan statis
4. Proyek 0 rupiah / non-komersil (donasi dari user boleh)
