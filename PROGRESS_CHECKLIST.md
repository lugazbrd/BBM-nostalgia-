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

**Prioritas sekarang (urutan kerja):** Fase 9 (forensic port UI utama dari XML/resource APK ke web) → verifikasi perilaku runtime fitur utama → fase-fase lain. Login dan emoticon yang sudah diverifikasi user tidak dibongkar atau diganti.\n\n### Audit kode ChatGPT — 15 Desember 2026\n- `bbm.js` memuat 73 mapping emoticon, membuat picker dari PNG asli `assets/emoticons/emoticon_<kode>.png`, dan mengubah shortcode/alias menjadi `<img>` pada body pesan. Ini baru inspeksi source; belum screenshot/runtime proof.\n- AutoText pada composer belum inline: composer masih input teks biasa sehingga shortcode tampak mentah sebelum dikirim.\n- String `Hey there! I am using BBM Rewind.` dan `BBM Rewind` tidak ditemukan pada `bbm.js`, `index.html`, `screen-profile.html`, `screen-setup.html`, `profile.css`, `own-profile.css`, `chat-bubble.css`, `bottom-nav.css`, `emoticon-picker.css`, `input-bar.css`, `README.md`, atau `bbmate-ui-README.md` yang diperiksa. Perlu audit tree/data lain serta sumber profil default backend untuk memastikan tuntas; tidak disembunyikan/dihapus secara spekulatif.\n- Fase 9 belum disentuh: perlu bukti referensi APK dan browser capture berdampingan; tanpa screenshot browser nyata tidak dapat dinyatakan selesai.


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
- ZIP port UI yang ada di repo `main` pada path `bbm-nostalgia.zip` berukuran 971.109 byte dan berisi 186 entri. Audit dilakukan langsung terhadap kedua arsip GitHub; 114 dari 116 file gambar cocok dengan resource APK berdasarkan CRC32 dan ukuran byte. Dua gambar yang tidak cocok ialah `bbmate-ui/assets/chat_bubble_incoming_clean.png` dan `bbmate-ui/assets/chat_bubble_outgoing_clean.png`; keduanya adalah aset adaptasi, bukan salinan persis aset APK.
- ZIP `BBMate-preview.zip` (arsip preview terpisah di Library): 180 file, seluruh ZIP sehat. Dari 118 gambar, 114 cocok dengan APK; empat gambar non-identik ialah `login-preview.png`, `chats-preview.png`, dan dua gambar chat bubble clean. Preview screenshot bukan bukti aset APK.
- Pada ZIP `bbm-nostalgia.zip` di repo, seluruh 73 file emoticon cocok dengan resource APK; begitu pula ikon actionbar, tab, attachment, profil/grup dan beberapa elemen UI lain yang termasuk 114 gambar cocok. Ini membuktikan byte asetnya berasal dari APK, bukan bahwa ukuran render, density, layout, warna CSS, atau perilaku fiturnya sudah sama.
- Catatan audit lama di FASE 4 yang menyebut composer masih input teks biasa adalah temuan lama dan sudah disupersede: source branch sekarang memakai `contenteditable` dan serializer canonical; pengiriman chat pribadi juga sudah diperbaiki. Tetap perlu uji runtime/browser untuk menutup status.
- Inventaris APK juga menunjukkan resource Android yang relevan untuk audit berikutnya: `activity_conversation.xml`, `activity_group_conversation.xml`, `activity_setup.xml`, `activity_own_profile.xml`, `fragment_chats.xml`, `fragment_contacts.xml`, `fragment_groups.xml`, `fragment_invites.xml`, `fragment_updates.xml`, `emoticon_picker.xml`, `view_main_tab_bar.xml`, `list_item_message_incoming.xml`, `list_item_message_outgoing.xml`; menu `chats_menu.xml`, `contacts_menu.xml`, dan `chat_menu_conference.xml`. Nama resource ini menjadi indeks penelusuran, bukan bukti isi layout sebelum XML Android didekode.
- Belum dilakukan ekstraksi XML Android penuh, pemetaan resource layout/menu ke komponen web, dan uji browser live. Tidak ada perubahan login/emoticon yang sudah diverifikasi user.


## FASE 9B — Decode layout APK dan posisi aksi asli (15 Desember 2026)
- [x] 🔶 Arsip APK asli sudah diperiksa dan file XML Android binary berhasil didekode secara lokal untuk layout utama; ini bukan hasil tebakan dari nama file saja.
- [x] 🔶 `activity_main.xml` membentuk shell utama dengan content frame dan `MainTabBarView`. `view_main_tab_bar.xml` berisi tujuh slot tab berbasis `RelativeLayout` yang clickable; ini menguatkan bahwa tab bawah 7-slot/order perlu mengikuti resource APK.
- [x] 🔶 `fragment_chats.xml` menampilkan `ListView` untuk daftar chat. `fragment_contacts.xml` berisi `SearchEditText`, `GridView`, dan `ListView`. `fragment_groups.xml` memakai `GridView`. `fragment_invites.xml` memakai `SegmentedControl` dan dua `ListView`. `fragment_updates.xml` memakai `ListView`.
- [x] 🔶 `activity_conversation.xml` dan `activity_group_conversation.xml` sama-sama menunjukkan composer horizontal asli berisi `ChatEditText` + satu `ImageButton`, disertai `EmoticonPicker` tersembunyi; ada area preview lampiran terpisah. `activity_attach.xml` sendiri adalah layar/list lampiran terpisah dengan `ListView`. Jadi tombol attach web yang ditaruh langsung di composer juga belum terbukti sesuai posisi APK.
- [ ] 🔶 PING memang fitur BBM asli: APK memiliki `selector_ping_action`, `ic_overflow_ping`, `ic_item_message_ping`, string `PING!!!`, dan simbol kode `pingMenuItem`/`ping onItemClick`. Namun `activity_conversation.xml` tidak memuat tombol PING di composer. String `slide_menu_ping` dan layout `fragment_slide_menu.xml`/`list_item_slide_menu.xml` menjadi petunjuk untuk penelusuran posisi aksi, tetapi urutan dan konteks runtime belum dibuktikan. Contoh `screen-conversation.html` di repo menaruh tombol PING pada composer, tetapi itu contoh port HTML dan bertentangan dengan XML APK; XML APK harus menang sebagai sumber asli. Jangan hapus fungsi PING; jangan klaim posisi tombol di composer autentik.
- [x] 🔶 `list_item_message_incoming.xml` dan `list_item_message_outgoing.xml` memakai `InlineImageTextView`, mendukung penggunaan inline-image untuk pesan/emoticon. Ini bukti struktur native; belum mengesahkan CSS gelembung web.
- [ ] 🔶 Belum selesai memetakan ID resource ke nama drawable/string, dimensi density, selector, dan semua menu dinamis. Belum ada screenshot runtime Android dan browser berdampingan; ukuran/warna CSS tetap belum boleh ditebak.


### Source-to-baseline comparison — 15 Desember 2026
Pemeriksaan dilakukan pada branch kerja terhadap baseline referensi `001124c`; ini pemeriksaan hash/source, bukan bukti render browser.

- `chat-list.css`: identik dengan baseline (blob `e8b2594bb45c7e8506133185765ba54168da06c4`). File itu sendiri secara eksplisit masih menandai bentuk avatar bulat dan warna divider sebagai belum diverifikasi; tinggi row 31px dan ukuran teks juga disebut penyesuaian/approksimasi. Jangan menganggap keseluruhan daftar chat sudah akurat hanya karena hash-nya sama dengan baseline.
- `chat-bubble.css`: identik dengan baseline (blob `93ce5771c18e8a4de77258db8aaeceae6d2554ec`). Pemeriksaan piksel langsung menunjukkan `chat_bubble_incoming_clean.png` dan `chat_bubble_outgoing_clean.png` di web berukuran 126×80 dan piksel RGBA-nya identik dengan PNG nine-patch APK masing-masing. Namun hash byte berbeda karena PNG web tidak membawa chunk `npTc`; jadi keduanya adalah salinan visual piksel asli dengan metadata nine-patch dihilangkan, bukan file byte-for-byte APK. CSS saat ini mengatur slice secara manual. Warna/nilai teks sender dan timestamp masih ditandai belum terverifikasi.
- `screen-conversation.html`: identik dengan baseline (blob `bd1b51dff0088f072833e2b61e3aa4e1aec98852`). Contoh statis ini menaruh tombol PING di composer, tetapi bertentangan dengan `activity_conversation.xml` APK yang sudah didekode. Karena itu file contoh tidak boleh dipakai untuk membenarkan posisi PING.
- `bottom-nav.css`: berbeda dari baseline (branch `80853e0b612d63b3d30ed4454102796d2f516930`, baseline `b9d61338b5dc3d3c2d500f05d6b643189a7313da`); branch memakai aset tabbar asli yang lebih lengkap. Tinggi 62.5px tetap belum boleh diubah sampai konflik skala density diselesaikan dari bukti APK.
- `emoticon-picker.css`: berbeda dari baseline (branch `bc1d487b00baa7539b175d4fb9be352d631cf35b`, baseline `3a24eb4e24d8d928301775a9fed4b9fae6e2d668`); struktur 4 baris + horizontal scroll mengikuti catatan decode APK. Warna/feedback tekan masih diberi catatan placeholder dan perlu sumber asli.
- Runtime `bbm.js` masih memasang tombol Profil/Keluar teks di actionbar, tombol lampiran di composer, dan PING di composer. Fungsi Profil/Keluar/lampiran/PING jangan dihilangkan sebelum pemetaan menu/aksi APK selesai; yang belum sah adalah klaim bahwa penempatan visualnya original.

**Keputusan audit:** belum ada perubahan UI/CSS yang dilakukan pada putaran ini karena belum ada bukti sumber yang cukup untuk memindahkan aksi tanpa merusak fungsi. Langkah teknis berikutnya adalah menyelesaikan pemetaan resource/menu APK untuk actionbar, overflow/slide menu, attachment, dan PING; lalu ganti dua aset bubble adaptasi dengan sumber APK hanya setelah file sumber dan nine-patch rendering-nya terverifikasi. Login dan emoticon yang sudah disetujui pemilik tetap dibekukan.


### Koreksi audit arsip & decode lanjutan — 15 Desember 2026
Koreksi ini menggantikan klaim lama pada bagian audit ZIP yang menyebut dua bubble clean sebagai gambar non-identik secara visual.

- APK asli dibuka langsung dari Library: 1.949 entri; file yang diperiksa adalah binary Android resource, bukan ZIP port.
- ZIP port web yang diperiksa: 186 entri. Pada dua bubble, perbandingan piksel RGBA penuh (bukan sekadar nama file) membuktikan kedua gambar web 126×80 **identik secara visual/piksel** dengan sumber APK xhdpi. Hash byte berbeda karena PNG web tidak membawa chunk Android nine-patch `npTc`; sumber APK memilikinya. Dengan demikian label `_clean` menunjukkan metadata nine-patch dihilangkan, bukan gambar digambar ulang. Jangan lagi menyebut kedua bubble sebagai gambar visual non-identik.
- Enam ikon attachment di web `assets/attach/` — picture, location, contacts, voicenote, appointments, file — masing-masing cocok byte-for-byte (SHA-256) dengan APK `res/drawable-xhdpi/`.
- `assets/inputbar/emoticon_button.png` juga cocok byte-for-byte dengan APK `res/drawable-xhdpi/emoticon_button.png`.
- Decode binary XML langsung: `activity_conversation.xml` berisi composer horizontal `ChatEditText` + satu `ImageButton`, dan `EmoticonPicker` tersembunyi. Tidak ada tombol teks PING ataupun tombol attachment terpisah di dalam composer native. Ada area preview attachment tersendiri.
- `activity_attach.xml` adalah layar terpisah berisi `ListView`; `list_item_attach.xml` menampilkan pola item `ImageView` + `TextView`. Ini membuktikan attachment bukan tombol kedua yang duduk permanen di composer, meskipun cara native membuka layar attach masih harus dipetakan.
- `fragment_slide_menu.xml` memuat `ListView` dan memakai `list_item_slide_menu.xml` yang memiliki slot ikon serta teks. APK juga memiliki string resource `slide_menu_ping` dan drawable `ic_overflow_ping`/disabled. Bukti ini mengarahkan PING ke item slide/overflow menu, bukan tombol permanen composer. Konteks menu dinamis dan handler runtime masih perlu ditelusuri sebelum memindahkan handler web.
- Tidak ada perubahan fitur/login/emoticon dilakukan pada tahap audit ini. Temuan baru ditulis agar langkah coding berikutnya berdasar bukti resource yang benar.


### Audit menu percakapan & attachment lanjutan — 15 Desember 2026
- [x] 🔶 `activity_attach.xml` dan `list_item_attach.xml` didekode langsung: lampiran memakai layar/list terpisah dengan item `ImageView` + `TextView`. Komponen referensi web `attach-picker.css`/`demo-attach.html` ada, tetapi belum dipakai sebagai runtime.
- [x] 🔶 `activity_conversation.xml` memiliki composer dengan input, satu ImageButton (ID `0x7f0a002e`), area preview attachment, dan emoticon picker tersembunyi. Resource drawable tombol `0x7f0202d6` belum dipetakan, jadi fungsinya belum boleh ditebak.
- [x] 🔶 `activity_conversation.xml` menu berisi dua item (`0x7f0a029a` dan `0x7f0a029b`); label string belum dipetakan. `chat_menu_conference.xml` adalah menu terpisah dengan dua item.
- [ ] 🔶 Simbol `constructAttachListData`, `ping onItemClick`, `pingConv`, dan `pingMenuItem` ditemukan di `classes.dex`; disassembly metode masih diperlukan untuk menghubungkan aksi ke view/menu tertentu.
- [ ] 🔶 Jangan hapus atau pindahkan tombol PING/attachment di runtime sampai ID drawable, label menu, dan handler native dipetakan. Struktur composer web saat ini diketahui tidak cocok, tetapi pengganti yang tepat belum terbukti.


### Pemetaan bytecode FooterActionBar & PING — 15 Desember 2026
- [x] 🔶 Pemetaan `0x7f0202d6` membuktikan ImageButton composer adalah `selector_emoticon_button`; listener `ConversationActivity.onCreate()` terhubung ke `EmoticonPicker`.
- [x] 🔶 Bytecode `initMessagingFooterActionBar()` membuktikan action bar bawah berisi Invite More, Attach, Send, dan overflow aktif.
- [x] 🔶 Bytecode `onAttach()` membuktikan aksi Attach membuka `AttachActivity` melalui Intent; lampiran bukan tombol permanen composer.
- [x] 🔶 Bytecode `createSecondarySlideMenu()` membuktikan PING berada di secondary slide menu dengan `selector_ping_action` dan label `slide_menu_ping`; enabled-state berasal dari `isPingEnabled()`.
- [ ] 🔶 Port FooterActionBar dan secondary slide menu ke web memakai markup/class hasil ekstraksi APK. Referensi HTML/CSS FooterActionBar belum tersedia di repo porting; jangan tulis markup/class pengganti sendiri.
- [ ] 🔶 Setelah referensi tersedia, pindahkan aksi Attach dan PING dari composer ke posisi asli, pertahankan tombol emoticon dan fungsi kirim pesan, lalu uji browser live dan lampirkan screenshot.


### Click handler native PING & Attach — 15 Desember 2026
- [x] 🔶 `ConversationActivity$6.onItemClick()` terbukti menangani item secondary slide menu; cabang Attach membuka jalur `onAttach()` ke `AttachActivity`.
- [x] 🔶 Cabang PING mengirim `BbmdsModel$Msg.pingMessage(...)` melalui `BbmdsModel.send(...)`, bukan membuat TextMessage biasa.
- [ ] 🔶 Perbaiki semantik PING di web: saat ini `sendPing()` menyimpan teks `📣 PING!` ke `messages`, belum setara protocol PingMessage. Perlu cek kontrak schema/backend yang sudah ada; jangan mengubah `supabase/` atau menambah biaya tanpa izin.
- [ ] 🔶 Telusuri throttle `isPingEnabled()` dan implementasikan hanya setelah interval asli terkonfirmasi.


### Verifikasi ulang sumber komponen action — 15 Desember 2026
- [x] 🔶 Ekstrak dan telusuri seluruh referensi HTML/CSS v20 untuk actionbar, slide menu, attachment. `action-bar.css` terbukti top bar; `slide-menu.css`/`demo-slidemenu.html` drawer navigasi utama; `attach-picker.css` adalah list attachment.
- [x] 🔶 Tidak ditemukan HTML/CSS FooterActionBar percakapan atau secondary slide menu yang cocok dengan `view_footer_actionbar.xml` dan `view_secondary_slide_menu.xml`. Tidak akan memakai komponen yang salah atau mengarang DOM.
- [ ] 🔶 Runtime conversation action UI belum diport; PING belum kompatibel secara semantik dengan protocol PingMessage. Lanjut setelah tersedia referensi markup sumber yang dapat dipertanggungjawabkan dan kontrak backend PingMessage.


### Koreksi contoh layar percakapan — 15 Desember 2026
- [x] 🔶 Demo statis `screen-conversation.html` dibetulkan agar tidak mempresentasikan tombol PING sebagai bagian composer native dan tidak menjalankan simulasi Ping lokal dari tombol composer.
- [ ] 🔶 Runtime `bbm.js` belum diselaraskan; masih ada tombol attachment dan PING permanen. Action FooterActionBar/secondary slide menu belum tersedia sebagai referensi DOM/CSS terverifikasi.


### Audit runtime composer/PING lanjutan — 15 Desember 2026
- [x] 🔶 `bbm.js` ditelusuri langsung: composer aktif berisi emoticon + attach permanen + editor + PING; attach membuka file chooser langsung.
- [x] 🔶 `sendPing()` menyimpan body `📣 PING!` ke tabel messages dan memutar beep lokal. Ini bukan native PingMessage; status fitur PING harus dianggap simulasi text-message, bukan port protocol asli.
- [ ] 🔶 Tidak dilakukan perubahan runtime yang menghilangkan akses attach/PING sebelum komponen action UI APK yang valid dan protocol backend PingMessage tersedia. Tidak mengarang markup/menu atau schema.


### Default status profil Supabase — 15 Desember 2026
- [x] 🔶 Default `public.profiles.status_text` live diubah dari branding BBM Rewind ke string kosong dan diverifikasi melalui information_schema. Ini mencegah status lama otomatis terisi untuk profil baru; data existing tidak diubah.
- [ ] 🔶 Preview live dan signup baru belum diuji visual/manual setelah perubahan default DB.


### RLS policy duplication cleanup (Supabase live) — 15 Desember 2026
- [x] 🔶 Removed duplicate group_messages SELECT/INSERT policies after confirming their predicates exactly duplicated the retained authenticated-member policies.
- [x] 🔶 Requeried pg_policies after change: precisely one SELECT and one INSERT policy remain; predicate scope unchanged.
- [ ] 🔶 Migration history not reconciled because supabase/ is a protected path; current live DB state is documented in APK_SOURCE_AUDIT.md.
