# Preview BBM Nostalgia

Branch preview: `bbm-nostalgia/rebuild-v20`

GitHub Actions mengekstrak `bbm-nostalgia-ui-v20-source.zip` ke folder build, menyalin halaman aplikasi, lalu deploy ke Cloudflare Worker terpisah bernama `bbm-nostalgia-preview`.

Deploy ini tidak menyentuh Worker produksi `bbmate` dan tidak mengubah database Supabase.

Secrets GitHub yang diperlukan:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

URL preview akan tersedia setelah workflow Cloudflare berhasil selesai.
