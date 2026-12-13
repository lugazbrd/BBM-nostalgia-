# BBM Nostalgia — Progress

## Tahap 0 — Rebuild bersih

- [x] Branch kerja terpisah dari main.
- [x] ZIP v20 ditemukan dan instruksi di dalamnya dibaca.
- [x] Basis branch dipilih dari riwayat yang sudah memiliki migrasi 0001–0023 agar migrasi 0021 tidak hilang.
- [ ] Front-end lama dibersihkan dari branch kerja.
- [x] Halaman login baru memakai identitas BBM Nostalgia.
- [x] Login berhasil mengarahkan ke halaman Chats.
- [x] Chats mengambil profiles, friendships, dan messages langsung dari Supabase.
- [x] Chats berlangganan Realtime untuk perubahan messages dan friendships.
- [ ] Uji end-to-end melalui akun pengguna di preview.
- [ ] Preview Cloudflare diperiksa lewat URL publik.

## Tahap 1 — UI

- [ ] Pasang dan rapikan komponen dari ZIP v20.
- [ ] Ganti data hardcode dengan data Supabase.
- [ ] Login, daftar, reset password.
- [ ] Chat pribadi dan status pengiriman.
- [ ] PING realtime dan suara.
- [ ] Profil, PIN, kontak, status.
- [ ] Grup dan broadcast.

## Bukti pengujian

| Area | Cek kode | Tes fungsi | Cek visual | Produksi |
|---|---|---|---|---|
| Login | Ya | Perlu uji ulang pengguna | Sudah | Preview |
| Chats | Ya | Menunggu uji akun pengguna | Menunggu cek pengguna | Preview |
| Supabase | Query schema/RLS diperiksa | Query data tervalidasi | Belum | Preview |
| Chat realtime | Belum | Belum | Belum | Belum |
| PING | Belum | Belum | Belum | Belum |

Catatan: preview UI statis tidak dihitung sebagai fitur chat yang sudah berfungsi.
