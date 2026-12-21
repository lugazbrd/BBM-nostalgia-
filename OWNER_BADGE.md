# Badge pemilik dan pertemanan otomatis

BBM Nostalgia menyediakan centang biru khusus pemilik proyek, **Lugas Firdaus**. Ini penanda internal proyek, bukan verifikasi resmi BlackBerry. Badge pemilik tidak boleh dapat diaktifkan sendiri oleh pengguna biasa.

## Yang sudah ada

- Kolom `profiles.is_verified` dan trigger proteksi perubahan badge ada pada migrasi 0002.
- Frontend membaca status badge dari profil.
- Migrasi `supabase/migrations/0022_owner_auto_friendship.sql` menyiapkan relasi pertemanan otomatis untuk akun baru dan fungsi backfill akun yang sudah ada.

## Pemeriksaan database terakhir

Pemeriksaan read-only menemukan kolom `profiles.is_verified` sudah tersedia dan ada **1 profil terverifikasi dari 2 profil**. Tabel `project_settings` belum ada, jadi konfigurasi auto-friend pemilik belum aktif. Tidak ada perubahan database produksi yang dilakukan.

## Aktivasi (belum otomatis aktif)

1. Pastikan migrasi 0002 sudah ada di database.
2. Periksa migration history database aktif. Jangan jalankan migrasi 0022 bila belum dipastikan aman dan urutannya benar.
3. Terapkan migrasi 0022 satu kali.
4. Di Supabase Dashboard → Authentication → Users, salin UUID akun pemilik.
5. Jalankan SQL berikut di SQL Editor, ganti UUID contoh dengan UUID pemilik yang benar:

```sql
insert into public.project_settings(setting_key, setting_value)
values ('owner_user_id', 'YOUR_OWNER_AUTH_USER_UUID')
on conflict (setting_key) do update
set setting_value = excluded.setting_value, updated_at = now();

update public.profiles
set is_verified = true
where id = 'YOUR_OWNER_AUTH_USER_UUID';

do $$
declare r record;
begin
  for r in select id from public.profiles loop
    perform public.ensure_owner_friendship(r.id);
  end loop;
end $$;
```

Setelah konfigurasi:
- Akun baru otomatis mendapat relasi kontak accepted dengan pemilik.
- Pemilik juga melihat akun baru sebagai kontak karena relasi disimpan dalam satu baris yang dibaca dari kedua sisi.
- Akun yang sudah ada diproses oleh backfill saat SQL di atas dijalankan.
- Relasi yang sudah berstatus blocked tidak dibuka otomatis.

**Penting:** migrasi dan konfigurasi ini belum dijalankan pada Supabase aktif. Jangan menyatakan fitur auto-friend atau centang biru sudah aktif sebelum keduanya diterapkan dan diuji dengan dua akun. Jangan memasukkan UUID, service-role key, atau secret ke JavaScript/frontend.
