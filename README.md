# BBM Nostalgia

Port web messenger **BBM Android klasik (2013)** berdasarkan aset, layout XML, dan resource APK sumber. Proyek independen dan tidak berafiliasi dengan BlackBerry.

## Aturan & Status Saat Ini

- **Biaya wajib Rp0** — tidak boleh ada billing, paket berbayar, atau layanan berbayar.
- **Branch kerja:** `preview/bbm-original-ui-fixes` (`main` tidak boleh disentuh tanpa izin pemilik).
- **Dibekukan / jangan disentuh:** form login & flow auth, database/Supabase, konfigurasi Cloudflare (`_headers`, `.assetsignore`), dan emotikon.
- **Fokus utama:** tampilan & aset asli BBM 2013 serta fungsi inti (**Profil, Kontak, Chat, PIN, Ping**).
- **Grup:** tetap placeholder saja (tidak ada CRUD/chat grup).
- **Status rilis:** belum final — masih tahap penyelarasan visual/parity UI dan pengujian perangkat nyata.

## Struktur Repo

```text
.
├── index.html                  # Entry point aplikasi web
├── bbm.js                      # Logika runtime utama
├── config.js                   # Konfigurasi runtime (jangan ubah Supabase/env)
├── sw.js                       # Service worker & precache offline
├── manifest.webmanifest        # Web app manifest (PWA)
├── *.css                       # Stylesheet komponen UI BBM (tetap di root untuk SW & CI)
├── assets/                     # Aset asli APK, ikon, suara, emotikon, 9-patch bersih
├── demos/                      # Halaman demo-*.html dan screen-*.html terisolasi
├── docs/                       # Semua dokumentasi terkelompok (lihat docs/README.md)
│   ├── audits/                 # Audit APK, aset, dan UI fidelity
│   ├── project/                # Briefing agent, author, donasi, owner badge
│   └── legacy/                 # Dokumen lama (arsip, bukan status aktif)
├── scripts/check-project.mjs   # Checker konsistensi repo, aset, SW, dan CSS
├── supabase/                   # SQL schema & migrations (dibekukan)
└── .github/workflows/          # CI static checks & export ZIP
```

## Dokumentasi Penting

- **[PROGRESS_CHECKLIST.md](PROGRESS_CHECKLIST.md)** — status setiap fitur, UI, dan pengujian.
- **[PROJECT_SOURCE_OF_TRUTH.md](PROJECT_SOURCE_OF_TRUTH.md)** — aturan kerja & keputusan pemilik.
- **[ROADMAP.md](ROADMAP.md)** — tahapan pengembangan.
- **[DEPLOY.md](DEPLOY.md)** — catatan deployment (perlu izin pemilik).
- **[docs/README.md](docs/README.md)** — indeks lengkap audit APK, catatan proyek, dan arsip lama.

## Cek Cepat Lokal

```bash
node scripts/check-project.mjs
node --check bbm.js && node --check config.js && node --check sw.js
```

## Pengembang

- Pengembang: Lugas Firdaus
- Donasi opsional: [Saweria](https://saweria.co/Lugas)
- Merek dan aset BBM adalah milik pemegang haknya; proyek ini bersifat independen.
