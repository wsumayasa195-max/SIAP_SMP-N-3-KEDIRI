# SIAP — Sistem Informasi Absensi Pelajar (frontend)

Frontend statis (HTML/CSS/JS murni) untuk **SMP Negeri 3 Kediri**, dilayani GitHub Pages. Backend: Google Apps Script (REST API) + Google Sheets.

- **Mulai dari sini:** baca [`PANDUAN-INSTALASI.md`](PANDUAN-INSTALASI.md).
- **Satu-satunya berkas yang diubah:** `js/config.js` (isi `GAS_URL` dengan URL `/exec`).
- Rute (hash): `#/dashboard`, `#/absensi`, `#/kartu`, `#/rekap`, `#/notifikasi`, `#/crm`, `#/data`, `#/pengaturan`, `#/darurat`.
- PWA: dapat dipasang di layar utama; cangkang aplikasi tersedia offline, data selalu dari server.
- Pustaka pihak ketiga: `js/vendor/qrcode.js` (qrcode-generator 1.4.4, MIT). Code 128 dibuat oleh `js/barcode.js` sendiri.
- Tidak ada rahasia di repositori ini; `GAS_URL` memang publik.
