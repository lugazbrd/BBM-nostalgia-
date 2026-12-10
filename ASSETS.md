# Aset BBMate

Slot aset lokal opsional. File hanya digunakan bila tersedia di `assets/bbm/`; pemilik dapat mencabut aset kapan saja dengan menghapus file terkait. Tidak ada hotlink eksternal.

| Slot | File (pemetaan manifest) | Sumber | Status izin |
|---|---|---|---|
| logo | `logo.png` | Aset lokal yang disediakan pemilik; fallback `icons/bbmate.svg` | izin dari pemilik: UI dan fitur utama |
| chats | `tab-chats.png` | Aset lokal pemilik; fallback ikon BBMate | izin dari pemilik: UI dan fitur utama |
| contacts | `tab-contacts.png` | Aset lokal pemilik; fallback ikon BBMate | izin dari pemilik: UI dan fitur utama |
| groups | `tab-groups.png` | Aset lokal pemilik; fallback ikon BBMate | izin dari pemilik: UI dan fitur utama |
| updates | `tab-updates.png` | Aset lokal pemilik; fallback ikon BBMate | izin dari pemilik: UI dan fitur utama |
| invites | `tab-invites.png` | Aset lokal pemilik; fallback ikon BBMate | izin dari pemilik: UI dan fitur utama |
| ping | `ping.png` | Aset lokal pemilik; fallback ikon BBMate / WebAudio | izin dari pemilik: UI dan fitur utama |
| send | `send.png` | Aset lokal pemilik; fallback ikon BBMate | izin dari pemilik: UI dan fitur utama |
| avatar | `avatar-default.png` | Aset lokal pemilik; fallback inisial kontak | izin dari pemilik: UI dan fitur utama |
| emoticon | `emoticon-smile.png` | Aset lokal pemilik; fallback emotikon SVG buatan BBMate | izin dari pemilik: UI dan fitur utama |
| pingSound | `ping.ogg` | Aset lokal pemilik; fallback sintesis WebAudio | izin dari pemilik: UI dan fitur utama |

- Logo/ikon di `icons/` dan emotikon SVG di `app.js` adalah karya independen BBMate.
- Suara Ping saat ini disintesis WebAudio tanpa file audio; slot `pingSound` disiapkan untuk aset lokal opsional.
- Tidak ada aset yang di-hotlink.
- Wajib tampil: "Independen, tidak berafiliasi dengan BlackBerry."
