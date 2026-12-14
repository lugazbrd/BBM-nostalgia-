# BBM Nostalgia

BBM Nostalgia adalah proyek messenger berbasis browser yang dikembangkan oleh Lugas Firdaus untuk mengenang BBM klasik. Proyek ini menggunakan aset asli dari APK BBM 1.0.0.72, milik BlackBerry, dipakai untuk tujuan nostalgia non-komersil. Proyek independen ini tidak berafiliasi dengan, didukung oleh, atau merupakan produk resmi BlackBerry.

## Status

Halaman masuk menggunakan Supabase Auth. Setelah masuk, halaman Obrolan menampilkan kontak yang sudah terhubung beserta pesan terbaru dari Supabase. Proyek ini masih dalam pengembangan dan belum siap untuk penggunaan produksi.

## Menjalankan

Situs ini merupakan aplikasi statis. Sajikan root repository melalui server web lokal atau deploy ke Cloudflare Pages. Gunakan konfigurasi Supabase pada `config.js`; jangan pernah menaruh `service_role` key di kode frontend. Pastikan URL redirect autentikasi Supabase sesuai dengan alamat situs.

Untuk konfigurasi database dan deployment, ikuti [DEPLOY.md](DEPLOY.md). Status pengembangan dan rencana kerja tersedia di [ROADMAP.md](ROADMAP.md).

## Informasi proyek

- Pengembang: Lugas Firdaus
- Donasi opsional: [Saweria](https://saweria.co/Lugas)
- Aset visual BBM merupakan milik BlackBerry dan digunakan di sini untuk tujuan nostalgia non-komersil.
