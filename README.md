# BBM Nostalgia

BBM Nostalgia adalah proyek messenger berbasis browser yang dikembangkan oleh Lugas Firdaus untuk mengenang BBM klasik. Proyek ini menggunakan aset asli dari APK BBM 1.0.0.72, milik BlackBerry, dipakai untuk tujuan nostalgia non-komersil. Proyek independen ini tidak berafiliasi dengan, didukung oleh, atau merupakan produk resmi BlackBerry.

## Status

Halaman masuk menggunakan Supabase Auth. Setelah masuk, halaman Obrolan menampilkan kontak yang sudah terhubung beserta pesan terbaru dari Supabase. Proyek ini masih dalam pengembangan dan belum siap untuk penggunaan produksi. Preview branch kerja: [BBM Nostalgia Preview](https://preview-bbm-original-ui-fixe.bbm-nostalgia-preview.pages.dev) — bukan situs produksi.

## Menjalankan

Situs ini merupakan aplikasi statis. Sajikan root repository melalui server web lokal atau deploy ke Cloudflare Pages. Gunakan konfigurasi Supabase pada `config.js`; jangan pernah menaruh `service_role` key di kode frontend. Pastikan URL redirect autentikasi Supabase sesuai dengan alamat situs.

Untuk konfigurasi database dan deployment, ikuti [DEPLOY.md](DEPLOY.md). Status pengembangan dan rencana kerja tersedia di [ROADMAP.md](ROADMAP.md).

## Informasi proyek

- Pengembang: Lugas Firdaus
- Donasi opsional: [Saweria](https://saweria.co/Lugas)
- Aset visual BBM merupakan milik BlackBerry dan digunakan di sini untuk tujuan nostalgia non-komersil.


## Status porting UI

Repository ini **belum dinyatakan final**. Targetnya adalah port web BBM Android 1.0.0.72 dengan aset visual asli APK dan fitur utama yang dipilih, bukan remake bergaya BBM. Auth, database, storage, dan realtime boleh memakai layanan web milik proyek; adaptasi platform harus dicatat terpisah dari elemen UI/aset original.

Progress memakai gerbang evidence di [ROADMAP.md](ROADMAP.md): checklist baru boleh dicentang setelah cocok dengan resource APK, dipakai oleh UI aktual, dan diuji. Aset yang sekadar tersimpan di folder tidak dihitung selesai. Placeholder/emoji/gambar buatan tidak boleh menggantikan aset original yang tersedia.

**Kebijakan stabilitas:** tahap yang sudah lulus dibekukan pada commit SHA. Perubahan tahap selanjutnya tidak boleh mengutak-atik komponen yang sudah disetujui tanpa alasan bug/regresi yang jelas dan tes ulang. Audit dan roadmap adalah catatan status, bukan klaim semua fitur telah selesai.


### Owner-verified checkpoints (14 Dec 2026)
- [x] Login page — owner confirms it is correct; frozen against unnecessary edits.
- [x] Original emoticon assets and feature — owner confirms correct; frozen against unnecessary edits.
- See [ROADMAP.md](ROADMAP.md) for remaining stages and freeze/change-control rules. Do not reopen these checkpoints absent a confirmed bug/regression or owner request.


## Kebijakan biaya

Target operasional proyek adalah **Rp0**: tidak membeli domain, hosting, add-on, langganan, atau layanan berbayar. Deployment direncanakan hanya memakai Cloudflare Pages Free dan Supabase Free yang sudah dikonfigurasi. Jangan mengaktifkan billing, upgrade paket, atau layanan berbayar. Paket gratis memiliki kuota dan kebijakan yang dapat berubah; bila kuota habis, aplikasi boleh dibatasi atau berhenti sementara, bukan dialihkan ke layanan berbayar. Domain `pages.dev` gratis digunakan selama proyek tetap pada layanan tersebut.
