# BBM Nostalgia (Web)

BBM Nostalgia adalah proyek messenger independen berbasis web yang mengadaptasi pengalaman BBM klasik. Proyek ini bukan aplikasi resmi BlackBerry dan tidak berafiliasi dengan BlackBerry Limited.

**Pemilik / author:** Lugas Firdaus

## Dua tampilan dalam satu aplikasi

- **BBM Original** — arah visual era perangkat BlackBerry klasik.
- **BBM Original Android** — arah visual BBM Android generasi awal.

Keduanya memakai satu akun, satu PIN, satu daftar kontak, satu riwayat chat, dan backend Supabase yang sama. Pergantian tampilan hanya mengubah presentasi, bukan data atau hak akses.

## Status implementasi saat ini

Fitur yang ditemukan di source frontend:

- Registrasi, login, logout, dan pemulihan password melalui Supabase Auth.
- Profil: nama tampilan, avatar, status ketersediaan, pesan pribadi, dan PIN akun.
- Kontak: pencarian melalui email/PIN dan permintaan pertemanan.
- Chat pribadi realtime, riwayat pesan, indikator terkirim/dibaca, Ping, balas/salin/teruskan, edit/tarik pesan.
- Emotikon vektor buatan proyek dan AutoText.
- Lampiran privat untuk chat pribadi (maksimum 10 MB).
- Status teks 24 jam.
- Grup: buat grup, tampilkan grup milik anggota, chat realtime, dan tambah anggota oleh pemilik/admin.
- PWA dan layout responsif.

**Status grup:** alur buat grup, keanggotaan, chat, dan tambah anggota memang ada di source. Namun pengelolaan grup belum setara BBM asli: belum ada layar daftar anggota lengkap, peran dan moderasi lengkap, foto grup, pengaturan grup, alur undangan dengan persetujuan anggota, album, kalender, dan daftar bersama. Fungsi grup belum boleh dianggap lulus sebelum diuji dengan beberapa akun pada database aktif.

**Pengaturan:** menu Pengaturan kini menyediakan pilihan tampilan dan preferensi ingat sesi; keduanya langsung diterapkan dan disimpan pada browser. Pengeditan profil tersedia terpisah. Ini belum mencakup seluruh pengaturan asli BBM (misalnya suara/notifikasi dan privasi lanjutan).

**Akurasi visual:** APK BBM Android 2013 asli disimpan terpisah di repo Android pada `original/BBM_apkasli.apk`. Source web saat ini masih memakai logo SVG buatan proyek dan emotikon vektor buatan proyek. Aset asli APK, suara, ikon, warna, jarak, dan layar belum dinyatakan berhasil dipindahkan atau dicocokkan secara pixel-accurate. Lihat [BBM_REFERENCE_AUDIT.md](BBM_REFERENCE_AUDIT.md). Jangan mengklaim hasil porting identik sebelum audit visual dan uji perangkat selesai.

## Struktur utama

- `index.html` — dokumen web utama.
- `app.js` — alur aplikasi dan interaksi.
- `style.css` dan `ui-modes.css` — tampilan.
- `icons/` — aset ikon proyek saat ini.
- `supabase/migrations/` — migrasi skema dan keamanan.
- `BBM_REFERENCE_AUDIT.md` — perbandingan fitur dan gap terhadap referensi.
- `ROADMAP.md` — urutan pekerjaan dan status yang belum diverifikasi.

## Backend dan keamanan

Frontend memakai Supabase Auth, Postgres, Storage, dan Realtime. Hanya URL Supabase dan publishable/anon key yang boleh berada di frontend. **Jangan pernah memasukkan service-role key, password, atau secret ke repository.**

Migrasi di folder `supabase/migrations` adalah riwayat perubahan bertahap, bukan file yang boleh dijalankan ulang secara membabi buta. Periksa migration history project aktif sebelum menjalankan apa pun. Migrasi 0022 menambahkan mekanisme pertemanan otomatis dengan satu-satunya profil terverifikasi sebagai pemilik, tetapi **belum aktif sampai migrasi diterapkan**. Petunjuknya ada di [OWNER_BADGE.md](OWNER_BADGE.md).

## Menjalankan / deploy

Aplikasi berupa static web app. Ikuti [DEPLOY.md](DEPLOY.md) dan gunakan HTTPS. Pastikan redirect URL Supabase Auth sesuai domain deployment. Jangan mengaktifkan layanan berbayar atau menambahkan billing; target proyek adalah biaya operasional Rp0 selama kuota gratis mencukupi.

## Batasan penting

- Ini proyek independen bergaya nostalgia, bukan port resmi atau klien resmi BBM.
- Kesesuaian UI dengan APK asli masih perlu audit aset dan screenshot layar per layar.
- Fitur realtime, grup, keamanan RLS, dan pemulihan akun perlu pengujian end-to-end dengan minimal dua akun.
- Layanan gratis dapat memiliki batas kuota, kapasitas, dan kebijakan yang berubah.
- Saweria bersifat donasi opsional; donasi tidak boleh menjadi syarat untuk memakai fungsi inti.

## Informasi proyek

- Author: **Lugas Firdaus**
- Donasi opsional: [Saweria](https://saweria.co/Lugas)
- [Panduan badge pemilik](OWNER_BADGE.md)
- [Audit referensi BBM](BBM_REFERENCE_AUDIT.md)
