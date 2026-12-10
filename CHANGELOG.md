# Changelog

## Fase 1 (di atas branch feat/b1-ui-architecture-design-board)
- Ping: bunyi (WebAudio, tanpa file audio), getar HP, layar bergoyang. Bisa dimatikan di menu "Suara notifikasi".
- Realtime sejak login: satu kanal `inbox` untuk pesan masuk, status baca, edit, tarik pesan. Notifikasi + suara walau chat lain/tab lain terbuka.
- `prompt()`/`confirm()` bawaan browser diganti dialog sendiri (cari, teruskan, edit, tarik pesan, undang grup, reaksi).
- Pemilih reaksi (8 emoji).
- Reply sekarang menyisipkan kutipan ke kolom pesan.
- CI diperbaiki: `supabase/NEXT_0018.sql` sinkron dengan migrasi 0018.
- Service worker cache `bbmate-v17`.

## Belum dikerjakan (butuh izin / migrasi baru)
- Status D (delivered) + realtime untuk friendships, reaksi, status, anggota grup (migrasi baru).
- Migrasi avatar hanya untuk kontak `accepted`.
- Hardening keamanan: rate limit PIN, tutup `add_group_member(email)`, sistem blokir, batas spam, batasan mime lampiran.
- Aset visual BBM Original/Android masih jauh dari asli (aset pribadi dipasang lokal di `assets-local/`).


## Fase 2 — Database (10 Desember 2026)
- Migrasi `0021_delivered_and_realtime.sql` dilaporkan telah dijalankan di Supabase oleh pemilik. Status ini berasal dari konfirmasi pemilik, bukan verifikasi langsung koneksi database.

## Fase 4 — UI + aset (10 Desember 2026)
- Dokumentasi kebijakan penggunaan aset pada fase uji, klasifikasi aktif/reserve, dan rencana penggantian sebelum rilis publik ditambahkan.
- Pencatatan dua skin BBM dan inventaris aset; payload binary masih harus diverifikasi/ditransfer ke repository.
