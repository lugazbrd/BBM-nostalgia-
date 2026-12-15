# BBM NOSTALGIA — CHECKLIST PROGRESS (per fase)

> Aturan pakai file ini:
> - ✅ = sudah diverifikasi LANGSUNG oleh user di preview live (screenshot/tes manual), bukan cuma klaim AI.
> - 🔶 = sudah dikerjakan/commit tapi BELUM diverifikasi visual oleh user.
> - ❌ = belum dikerjakan / diketahui masih salah.
> - AI agent (Copilot/ChatGPT) HANYA BOLEH ubah status jadi 🔶 (sudah commit, minta verifikasi), TIDAK BOLEH menandai ✅ sendiri. Yang boleh ubah jadi ✅ cuma user atau Claude setelah dicek langsung.
> - Sebelum mulai kerja di satu poin, baca dulu `AGENT_BRIEFING.md`.

---

## FASE 0 — Infrastruktur
- [x] ✅ Supabase project aktif & tersambung
- [x] ✅ Cloudflare Pages terhubung ke branch `preview/bbm-original-ui-fixes`, ada URL live
- [ ] 🔶 GitHub Actions CI jalan tanpa perlu approve manual tiap commit
- [x] ✅ Login dasar (email+password) bisa dipakai di preview live

## FASE 1 — Auth lengkap
- [ ] 🔶 Signup/daftar akun baru
- [ ] 🔶 Reset password
- [x] ✅ "Ingat saya" (remember me)
- [ ] ❌ Pesan error login yang jelas (belum ditest)

## FASE 2 — Navigasi & buka chat
- [x] ✅ Tab bawah bisa diklik pindah-pindah (Obrolan/Kontak/Grup/Pembaruan/Undangan)
- [x] ✅ Label tab sudah Bahasa Indonesia yang benar
- [ ] 🔶 Klik baris chat membuka halaman percakapan dengan isi pesan asli

## FASE 3 — Pesan realtime & Ping
- [ ] 🔶 Kirim pesan tersimpan ke Supabase & muncul realtime
- [x] ✅ Tombol PING berbunyi (pakai `beep.ogg` asli) dan muncul baris "PING!!!"
- [ ] ❌ Pagination/riwayat pesan lama

## FASE 4 — Emoticon & AutoText
- [ ] ❌ Picker pakai 73 PNG asli (masih emoji Android bawaan — SALAH, berulang kali diklaim selesai tapi masih salah)
- [ ] ❌ AutoText convert kode jadi gambar inline di composer (masih tampil teks mentah — SALAH)
- [ ] ❌ Tombol buka emoticon picker ukuran & posisi jelas (sekarang kekecilan/ketumpuk)

## FASE 5 — Kontak & undangan
- [ ] 🔶 Tambah kontak via PIN/email
- [ ] 🔶 Tab Kontak pakai struktur/CSS asli (`screen-contacts.html`)
- [ ] 🔶 Tab Undangan pakai struktur/CSS asli

## FASE 6 — Grup
- [ ] 🔶 Buat grup, buka grup, chat grup
- [ ] 🔶 Tab Grup pakai struktur/CSS asli (`screen-groups.html`)

## FASE 7 — Profil & lampiran
- [ ] 🔶 Edit profil (nama, status, foto)
- [ ] ❌ Hapus teks default "Hey there! I am using BBM Rewind." dari data profil (masih muncul — SALAH)
- [ ] 🔶 Upload & kirim lampiran

## FASE 8 — Pembaruan/feed
- [ ] 🔶 Tab Pembaruan menampilkan status 24 jam

## FASE 9 — Kesesuaian visual keseluruhan
- [ ] ❌ Tampilan umum (warna, bentuk bubble, tombol, ikon nav) mirip BBM original 2013 Android — **MASIH BELUM**, ini masalah paling sering berulang
- [ ] ❌ Tidak ada branding "BBM Rewind"/nama proyek lama di mana pun

## FASE 10 — Dokumentasi
- [ ] 🔶 `README.md` & `ROADMAP.md` disinkronkan dengan `AGENT_BRIEFING.md`
- [x] ✅ `AGENT_BRIEFING.md` sudah ada di repo

---

**Prioritas sekarang (urutan kerja):** Fase 4 (emoticon/AutoText) → Fase 7 poin branding → Fase 9 (visual fidelity) → sisanya verifikasi ulang satu-satu.
