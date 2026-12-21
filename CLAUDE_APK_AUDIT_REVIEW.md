# Review Audit Claude — BBM Android 2013

Tanggal review: 22 Desember 2026  
Sumber: Library file `BBM_ORI_AUDIT_PROGRESS.md` (audit APK 1.0.0.72).  
Ruang lingkup review ini adalah temuan internal transport/protokol APK. Ini bukan audit visual UI web.

## Temuan yang dapat dipakai

- APK sumber adalah paket `com.bbm`, versi 1.0.0.72 (versionCode 72).
- Jalur Shunt bawaan dipilih saat `shunt=true`; konfigurasi `assets/shunt.properties` tidak ada pada arsip sumber, hanya `shunt.properties.example`.
- `ShuntServiceLayer` membuat koneksi BBMDS dan Groups terpisah.
- `ShuntBroker` menggunakan TCP plaintext dan framing panjang byte UTF-8, newline, lalu JSON. Contoh envelope adalah satu-key JSON seperti `textMessage`, `pingMessage`, `startChat`, dan `messageStatus`.
- `openBbidScreen()` mengembalikan false dan state kredensial BBID mulai kosong. Shunt tidak otomatis menyediakan login akun.
- Arsip APK memuat OpenSSL 1.0.1e, libcurl 7.30.0, serta sertifikat CA yang tanggal kedaluwarsanya tercatat 24 Desember 2019. Temuan ini adalah risiko teknis untuk jalur native lama, bukan bukti bahwa web Supabase memakai komponen tersebut.
- Audit read-only melaporkan backend Supabase web sudah memiliki tabel profiles, friendships, messages, group, group_messages dan RPC receipt. Tidak ada perubahan database dalam audit tersebut.
- Audit Claude menyimpulkan belum ada APK modifikasi yang dibuat atau diuji. Kunci privat penandatangan APK asli tidak ada di arsip; APK modifikasi tidak dapat menjadi update in-place dengan signature asli.

## Keputusan untuk proyek aktif BBM Nostalgia Web

1. Temuan Shunt **tidak mengubah target proyek**. Proyek aktif tetap port web browser, bukan build APK dan bukan penggantian aplikasi Android asli.
2. Jangan menghubungkan browser publik langsung ke ShuntBroker/TCP plaintext. Jangan menambahkan endpoint atau bridge Shunt ke web hanya berdasarkan audit ini.
3. Untuk web, jalur yang sedang dipakai tetap Supabase HTTPS/Auth/Realtime yang sudah ada. Kesesuaian semantik protokol BBM native belum diklaim.
4. Temuan Shunt, sertifikat lama, transport, dan threat model disimpan sebagai bahan **tahap keamanan sebelum rilis**, setelah audit UI/fungsi yang diminta pemilik selesai.
5. Jangan mengubah schema, RLS, Auth, Storage, Edge Function, atau data hanya untuk menindaklanjuti catatan Claude tanpa audit dan persetujuan ruang lingkup tersendiri.

## Hal yang tetap belum terbukti

- Kesetaraan penuh urutan request/response BBMDS dan Groups.
- Pemetaan semua field model native ke schema web.
- Kemampuan login BBID melalui Shunt.
- Transport TLS aman untuk ShuntBroker.
- Runtime test APK modifikasi.
- Kesetaraan protocol PingMessage native dengan pesan Ping pada web.

## Batas biaya dan rilis

- Tidak ada layanan berbayar, upgrade, atau billing yang boleh diaktifkan.
- Tidak ada perubahan pada database atau konfigurasi backend sebagai hasil review ini.
- Tidak ada deployment production atau build APK yang dilakukan.
