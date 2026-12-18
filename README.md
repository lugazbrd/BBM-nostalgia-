# BBM Nostalgia

BBM Nostalgia adalah proyek web independen bernuansa BBM klasik, dibuat oleh Lugas Firdaus. Proyek ini ditujukan untuk nostalgia dan penggunaan santai, bukan layanan pesan darurat atau layanan komersial. Proyek tidak berafiliasi dengan BlackBerry.

## Sumber UI

Satu-satunya sumber komponen UI untuk rebuild ini adalah `bbm-nostalgia-ui-v20-source.zip`. Arsip diekstrak saat proses build preview ke folder `bbm-nostalgia-ui/`. Struktur layar di dalamnya menjadi referensi untuk komponen dan halaman; data contoh tidak boleh dianggap sebagai data akun nyata.

## Backend

- Supabase project yang sudah ada tetap digunakan.
- Seluruh isi `supabase/migrations/` dipertahankan apa adanya pada branch rebuild ini.
- Jangan menjalankan ulang migrasi yang sudah diterapkan pada database aktif.
- Jangan menambahkan migrasi baru tanpa memeriksa skema dan kebutuhan aktual.
- Kunci `service_role` tidak boleh dimasukkan ke frontend. `config.js` hanya berisi URL dan publishable key untuk client.

## Login

Login memakai Supabase Auth yang sudah tersedia. Sesi pada halaman ini disimpan di `sessionStorage`, sehingga tidak dibuat sebagai sesi permanen lintas tab/peramban.

## Preview

- Halaman login: `/`
- Galeri referensi layar: `/preview.html`

Layar-layar pada galeri adalah contoh visual statis dari arsip v20. Integrasi data, chat realtime, PIN, status, dan PING ke backend dilakukan bertahap dan hanya dinyatakan selesai setelah diuji.

## Biaya

Pengembangan diarahkan menggunakan layanan gratis yang sudah tersedia. Tidak ada pembayaran, langganan, atau fitur berbayar di aplikasi.
