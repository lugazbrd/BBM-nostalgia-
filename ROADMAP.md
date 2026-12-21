# BBM Nostalgia — roadmap dan status kerja

Dokumen ini mencatat status berdasarkan pemeriksaan source repository. Status database dan runtime harus dibuktikan terpisah; jangan menandai fitur selesai hanya karena fungsi JavaScript atau SQL tersedia.

## Kondisi saat ini

- Web: static SPA memakai `index.html`, `app.js`, `style.css`, `ui-modes.css`, dan Supabase.
- Dua mode presentasi tersedia: **BBM Original** dan **BBM Original Android**. Keduanya memakai backend yang sama.
- Fitur inti sebagian sudah ada di source: akun, profil/PIN, kontak, chat pribadi realtime, Ping, emotikon buatan proyek, status 24 jam, lampiran privat, dan grup dasar.
- Grup bukan hanya menu placeholder: source memiliki create group, membership, group chat realtime, dan add-member RPC. Namun pengalaman/pengelolaan grup belum lengkap dan belum dibuktikan lewat uji multi-akun.
- Menu Pengaturan sekarang berfungsi untuk mode UI dan preferensi ingat sesi; pengeditan profil tersedia terpisah. Pengaturan belum setara dengan opsi asli APK.
- Aset logo dan emotikon saat ini buatan proyek, bukan resource APK yang sudah diekstrak.
- APK BBM Android 2013 asli tersedia di repo Android. Audit DEX tersedia, tetapi audit visual/resource belum selesai.
- Migrasi `0022_owner_auto_friendship.sql` sudah ditambahkan ke repo web. Frontend sudah memiliki subscription Realtime untuk memperbarui daftar kontak kedua sisi. **Migrasi belum diterapkan pada database aktif.** Setelah diterapkan, profil dengan `is_verified = true` menjadi pemilik otomatis; akun baru langsung berteman dan akun lama di-backfill.
- Tidak ada layanan berbayar yang boleh ditambahkan. Target biaya Rp0.

## Catatan database aktif (hasil baca langsung)

Migration registry Supabase aktif saat pemeriksaan terakhir memuat:

- `friend_lookup_by_email_or_pin`
- `profile_avatars`
- `profile_status_text_permissions`
- `0021_delivered_and_realtime`
- `group_chat_foreign_keys`
- `group_picture_storage_access`
- `message_type_ping`

Pemeriksaan skema read-only mengonfirmasi tabel `profiles` memiliki `id`, `pin`, dan `is_verified`; tabel `friendships` memiliki kolom relasi dan status. Tabel `project_settings` memang tidak digunakan; migrasi 0022 memakai satu-satunya profil `is_verified = true` sebagai identitas pemilik. `friendships` sudah tercantum pada publication `supabase_realtime`.

**Jangan menganggap nomor file migrasi repo sama dengan version registry Supabase.** Migrasi 0022 belum ada di database dan belum dijalankan. Tidak ada perubahan database produksi yang dilakukan dalam pekerjaan ini.

Pemeriksaan data read-only juga menemukan `chat_groups`, `group_members`, dan `group_messages` masing-masing masih kosong (0 baris). Source mempunyai fungsi grup, tetapi belum ada data grup aktif untuk membuktikan alurnya. Supabase Advisor tidak melaporkan temuan critical; warning yang tersisa mencakup leaked-password protection nonaktif, 31 RLS init-plan, 9 SECURITY DEFINER yang callable oleh authenticated, dan 2 policy SELECT permissive ganda.

## Prioritas pengerjaan

### P0 — Kebenaran dan keamanan
1. Verifikasi migration history Supabase aktif sebelum migrasi baru dijalankan.
2. Terapkan 0022 hanya setelah dipastikan urutannya benar; atur UUID pemilik melalui SQL Editor, aktifkan badge, dan backfill kontak lama.
3. Uji dua akun untuk signup, friendship, chat realtime, delivered/read, file, profile, group, dan reconnect.
4. Selesaikan temuan keamanan Supabase: leaked-password protection, RLS, SECURITY DEFINER, indeks FK, policy duplikat, dan pembatasan abuse/rate.
5. Pastikan tidak ada secret/service-role key di frontend atau repo.

### P1 — Port visual berdasarkan APK, bukan tebakan
1. Ekstrak dan inventaris seluruh resource APK: drawable/mipmap, XML layout, font, warna, animasi, dan audio.
2. Ambil screenshot layar asli pada ukuran/density yang diketahui.
3. Bandingkan layar web berdampingan: login, daftar chat, kontak, profil/PIN, chat, emotikon, menu, grup, update, dialog, dan pengaturan.
4. Port aset yang dapat digunakan secara sah; simpan sumber/atribusi dan catatan asal resource.
5. Cocokkan ukuran, warna, tipografi, padding, posisi, state, dan suara satu per satu.

### P2 — Fitur yang masih kurang
1. Pusat Pengaturan yang benar-benar menyimpan dan menerapkan setiap opsi.
2. Profil kontak lengkap, QR/barcode PIN, kategori kontak, blokir/hapus, dan pengaturan privasi.
3. Grup lengkap: daftar anggota, role/admin, pengaturan grup, foto grup, alur undangan, leave/remove, dan media.
4. Typing indicator, delivery state yang konsisten, notifikasi latar, voice note, broadcast, dan multi-person chat bila sesuai baseline APK.

### P3 — Siap publik
1. Uji lintas browser/perangkat, jaringan buruk, reconnect, dan beban.
2. Audit aksesibilitas, privasi, legal, backup, monitoring, dan pemulihan.
3. Verifikasi deployment static HTTPS dan konfigurasi redirect Supabase.
4. Pastikan penggunaan kuota gratis cukup; jangan aktifkan billing atau layanan berbayar.

## Aturan perubahan

- Jangan menebak warna, posisi, ikon, suara, atau perilaku yang belum diperiksa pada APK.
- Jangan menandai fitur selesai tanpa uji runtime.
- Jangan menjalankan ulang migrasi yang sudah diterapkan.
- Jangan mengubah data produksi atau menerapkan migrasi ke Supabase tanpa pemeriksaan riwayat dan persetujuan yang diperlukan.
- Jangan menambahkan biaya, billing, secret, atau service-role key.
- Pertahankan satu backend dan satu akun untuk kedua mode UI.
