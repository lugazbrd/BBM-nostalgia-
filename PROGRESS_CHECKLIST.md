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
- [ ] 🔶 Implementasi saat ini memetakan 73 kode dan merender PNG dari `assets/emoticons/`; perlu verifikasi browser langsung, bukan klaim visual final.
- [ ] 🔶 AutoText kode `[bbm:0x..]` sudah memiliki konversi inline pada composer `contenteditable` dan body pesan menggunakan PNG berdasarkan mapping kode. Pengiriman pesan pribadi kini membaca isi composer melalui serializer canonical; pengujian runtime/browser dan verifikasi seluruh alias masih diperlukan.
- [ ] 🔶 Tombol picker dan panel memakai aset PNG serta CSS grid 4 baris horizontal; posisi/ukuran dan potensi overlap belum diuji di browser ponsel.

## FASE 5 — Kontak & undangan
- [ ] 🔶 Tambah kontak via PIN/email
- [ ] 🔶 Tab Kontak pakai struktur/CSS asli (`screen-contacts.html`)
- [ ] 🔶 Tab Undangan pakai struktur/CSS asli

## FASE 6 — Grup
- [ ] 🔶 Buat grup, buka grup, chat grup
- [ ] 🔶 Tab Grup pakai struktur/CSS asli (`screen-groups.html`)

## FASE 7 — Profil & lampiran
- [ ] 🔶 Edit profil (nama, status, foto)
- [x] 🔶 Data profil default “Hey there! I am using BBM Rewind.” adalah konten profil yang dapat diedit pengguna, bukan bug kode; tidak perlu dihapus/diubah.
- [ ] 🔶 Upload & kirim lampiran

## FASE 8 — Pembaruan/feed
- [ ] 🔶 Tab Pembaruan menampilkan status 24 jam

## FASE 9 — Kesesuaian visual keseluruhan
- [ ] 🔶 Audit source terhadap commit `001124c`: `chat-bubble.css`, `screen-chats.html`, `action-bar.css`, dan `chat-list.css` identik; `bottom-nav.css` di branch memiliki port aset/selector APK yang lebih rinci (tidak direvert ke CSS lama). Struktur nav live-code dipulihkan ke 7 slot/order BBM (overflow, Undangan, Pembaruan, Obrolan, Kontak, Grup, overflow). Perlu screenshot dan verifikasi ukuran/warna/asset render browser sebelum menyatakan fidelity.
- [ ] ❌ Tidak ada branding "BBM Rewind"/nama proyek lama di mana pun

## FASE 10 — Dokumentasi
- [ ] 🔶 `README.md` & `ROADMAP.md` disinkronkan dengan `AGENT_BRIEFING.md`
- [x] ✅ `AGENT_BRIEFING.md` sudah ada di repo

---

**Prioritas sekarang (urutan kerja):** Fase 4 (emoticon/AutoText) → Fase 7 poin branding → Fase 9 (visual fidelity) → sisanya verifikasi ulang satu-satu.\n\n### Audit kode ChatGPT — 15 Desember 2026\n- `bbm.js` memuat 73 mapping emoticon, membuat picker dari PNG asli `assets/emoticons/emoticon_<kode>.png`, dan mengubah shortcode/alias menjadi `<img>` pada body pesan. Ini baru inspeksi source; belum screenshot/runtime proof.\n- AutoText pada composer belum inline: composer masih input teks biasa sehingga shortcode tampak mentah sebelum dikirim.\n- String `Hey there! I am using BBM Rewind.` dan `BBM Rewind` tidak ditemukan pada `bbm.js`, `index.html`, `screen-profile.html`, `screen-setup.html`, `profile.css`, `own-profile.css`, `chat-bubble.css`, `bottom-nav.css`, `emoticon-picker.css`, `input-bar.css`, `README.md`, atau `bbmate-ui-README.md` yang diperiksa. Perlu audit tree/data lain serta sumber profil default backend untuk memastikan tuntas; tidak disembunyikan/dihapus secara spekulatif.\n- Fase 9 belum disentuh: perlu bukti referensi APK dan browser capture berdampingan; tanpa screenshot browser nyata tidak dapat dinyatakan selesai.


### Audit CSS cascade & overlap — 15 Desember 2026
- [x] 🔶 `index.html` memuat stylesheet komponen, `bbm-shell.css`, lalu `bottom-nav.css` terakhir; tidak ada `<style>` inline atau stylesheet lain sesudahnya. Urutan terakhir tampak disengaja untuk selector tab-bar; belum ada bukti CSS “ketimpa” sebagai akar masalah.
- [ ] 🔶 Pemeriksaan statis menemukan composer bar memuat tombol emoticon 42px + margin 8px, lampiran 42px + margin 8px, editor fleksibel, dan PING. Ini kandidat konflik/penyempitan pada viewport sempit, bukan bukti computed-style/z-index. Browser DevTools/screenshot live belum tersambung, jadi overlap aktual dan computed style tidak dapat diukur/dituduhkan.

### PIN profil read-only — 15 Desember 2026
- [x] 🔶 `loadOwnProfile()` sekarang mengambil kolom `pin`; dialog Profil menampilkan PIN akun sebagai output read-only, uppercase dan hanya menerima format 8 digit hex. Nilai yang tidak valid ditampilkan sebagai “PIN belum tersedia” (tidak dipalsukan).
- [ ] 🔶 Implementasi commit; belum diverifikasi terhadap kebijakan SELECT/RLS tabel `profiles` maupun render browser live. Harus diuji memakai akun sendiri.


## FASE 9A — Main-screen forensic port (15 Des 2026)
- [ ] 🔶 **Belum boleh dinyatakan port original.** `screen-chats.html` pada baseline `001124c` adalah contoh layar statis/dokumentasi (nama kontak dummy, inline body style), bukan bukti runtime Android. Pakai hanya class/markup component yang bisa ditautkan ke XML/drawable APK.
- [x] 🔶 Shell runtime sudah memakai outer `.bbm-screen`, actionbar, `.bbm-screen-body.bbm-chat-list`, conversation screen dan `.bbm-tab-bar`; chat rows menggunakan `.bbm-chat-row`, `.bbm-chat-row-body`, `.bbm-chat-title`, `.bbm-chat-subtitle`, `.bbm-chat-date` sesuai contoh referensi.
- [ ] 🔶 Ketidaksesuaian yang terlihat nyata: actionbar Chats menambahkan tombol teks Profil/Keluar yang tidak ada pada `screen-chats.html`; composer menambahkan tombol attachment dan PING, sementara catatan `input-bar.css` menyatakan layout APK hanya tombol emoticon dan input IME_SEND. Jangan dipertahankan sebagai klaim original; mapping fungsi ke action/menu asli harus ditelusuri dari APK XML/drawable sebelum perubahan visual.
- [ ] 🔶 `chat-list.css` mengakui avatar bulat, divider, tinggi row, dan font-size sebagai asumsi/placeholder/approksimasi. `chat-bubble.css` juga mengakui warna/size sender/timestamp belum diverifikasi. Nilai-nilai itu wajib ditelusuri ke resource asli, bukan dikoreksi dengan tebakan.
- [ ] 🔶 `bottom-nav.css` branch memuat 62.5px tinggi; catatan referensi menyebut resource 62.5dip pada xhdpi lalu baseline `001124c` membagi menjadi 31px. Konflik skala harus diselesaikan dari `resources.arsc` + screenshot/measure APK sebelum memilih angka. Tidak dilakukan perubahan spekulatif.
- [ ] 🔶 Runtime/browser screenshot dan side-by-side APK belum tersedia. Tidak ada CSS “fix” yang boleh disahkan hanya dari inspeksi source.


### Perbaikan jalur kirim pesan pribadi — 15 Desember 2026
- Commit `ae6ae1f5253329ca0cf17c557243e9a38946ee22`: `sendMsg()` sebelumnya membaca `input.value`, padahal elemen `#messageInput` adalah `contenteditable`. Sekarang isi pesan diambil melalui `composerToCanonical(input).trim()`, sehingga teks dan token emoticon yang direpresentasikan sebagai gambar inline diserialisasi ke format `[bbm:0x..]` sebelum disimpan.
- Pemeriksaan source mengonfirmasi perubahan satu baris pada branch preview. Belum ada bukti screenshot/browser runtime; status tetap 🔶 dan belum dinyatakan lulus.


### Audit arsip APK asli vs ZIP port UI — 15 Desember 2026
- Arsip `BBM_apkasli.zip` berhasil dibuka sebagai paket APK: 1.949 entri, `testzip()` bersih. Di dalamnya terdapat `AndroidManifest.xml`, `classes.dex`, `resources.arsc`, 181 XML layout, 8 menu, serta resource drawable Android. Ini menjadi sumber pembanding; belum berarti seluruh fitur APK dapat dipindahkan ke browser.
- ZIP port UI `bbmate-ui-v20-final(1)(1).zip`: 172 file, seluruh ZIP sehat. Dari 116 file gambar, 114 identik byte-per-byte dengan resource APK (SHA-256 sama). Dua gambar yang bukan salinan persis dari APK ialah `assets/chat_bubble_incoming_clean.png` dan `assets/chat_bubble_outgoing_clean.png`; keduanya harus diperlakukan sebagai aset hasil adaptasi, bukan aset original.
- ZIP `BBMate-preview.zip`: 180 file, seluruh ZIP sehat. Dari 118 gambar, 114 identik byte-per-byte dengan APK. Empat gambar non-identik: `login-preview.png`, `chats-preview.png`, serta dua gambar chat bubble clean di atas. Preview screenshot bukan bukti aset APK.
- Hasil ini membuktikan sebagian besar aset gambar pada kedua ZIP memang disalin langsung dari APK, khususnya seluruh 73 emoticon yang ada di paket UI, serta ikon navigasi, lampiran, profil, grup dan suara yang cocok berdasarkan hash. Ini belum membuktikan kesesuaian ukuran, density, layout, warna CSS, atau bahwa setiap fitur Android sudah terport dengan benar.
- Catatan audit lama di FASE 4 yang menyebut composer masih input teks biasa adalah temuan lama dan sudah disupersede: source branch sekarang memakai `contenteditable` dan serializer canonical; pengiriman chat pribadi juga sudah diperbaiki. Tetap perlu uji runtime/browser untuk menutup status.
- Belum dilakukan ekstraksi XML Android penuh, pemetaan resource layout/menu ke komponen web, dan uji browser live. Tidak ada perubahan login/emoticon yang sudah diverifikasi user.
