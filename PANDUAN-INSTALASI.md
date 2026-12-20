# Panduan Instalasi SIAP — SMP Negeri 3 Kediri

Panduan ini untuk pemula (tanpa pengalaman coding). Total waktu ±45–60 menit. Kerjakan **berurutan**.

SIAP terdiri dari dua bagian yang dipasang terpisah:

| Bagian | Isinya | Dipasang di |
|---|---|---|
| **Backend** | 7 berkas `.gs` + `appsscript.json` | Google Apps Script (akun Google sekolah) |
| **Frontend** | `index.html`, `css/`, `js/`, dll. (di dalam ZIP) | GitHub Pages (situs gratis) |

Database-nya adalah Google Sheets yang dibuat **otomatis** di Google Drive Anda.

---

## BAGIAN A — Backend (Google Apps Script)

### A1. Buat proyek Apps Script
1. Masuk ke akun Google yang akan menjadi **pemilik data sekolah** (disarankan akun sekolah/TU, bukan akun pribadi).
2. Buka <https://script.google.com> → **Proyek baru**.
3. Klik nama proyek (“Proyek tanpa judul”) → ganti menjadi `SIAP SMPN 3 Kediri`.

### A2. Tempel semua berkas kode
Di panel kiri ada berkas `Kode.gs`. Anda akan membuat total **7 berkas `.gs`**:

| No | Nama berkas di editor | Berkas yang diunduh |
|---|---|---|
| 1 | `Kode` (sudah ada) | `Kode.gs` |
| 2 | `Keamanan` | `Keamanan.gs` |
| 3 | `Absensi` | `Absensi.gs` |
| 4 | `DataMaster` | `DataMaster.gs` |
| 5 | `Notifikasi` | `Notifikasi.gs` |
| 6 | `CRM` | `CRM.gs` |
| 7 | `Migrasi` | `Migrasi.gs` |

Cara untuk **setiap** berkas:
1. Klik tanda **+** di samping “Berkas” → **Skrip** → ketik nama (tanpa `.gs`) → Enter. (Untuk `Kode`, cukup buka berkas yang sudah ada dan hapus isinya.)
2. Buka berkas unduhan dengan Notepad/TextEdit → **Ctrl+A**, **Ctrl+C**.
3. Kembali ke editor Apps Script → hapus isi lama → **Ctrl+V**.

Lalu manifest:
1. Klik ⚙️ **Setelan proyek** (kiri) → centang **“Tampilkan berkas manifes ‘appsscript.json’ di editor”**.
2. Kembali ke **Editor** → buka `appsscript.json` → hapus isinya → tempel isi `appsscript.json` yang diunduh.
3. Klik ikon 💾 **Simpan** (atau **Ctrl+S**).

> ✅ Periksa: di panel kiri ada 7 berkas `.gs` + `appsscript.json`. Nama harus persis seperti tabel.

### A3. Jalankan setup (sekali saja)
1. Di bagian atas editor, pilih fungsi **`setupAppEnvironment`** pada menu dropdown → klik **Jalankan**.
2. Muncul **“Perlu otorisasi”** → **Tinjau izin** → pilih akun Anda.
3. Jika muncul peringatan **“Google belum memverifikasi aplikasi ini”**: klik **Lanjutan** → **Buka SIAP SMPN 3 Kediri (tidak aman)** → **Izinkan**. *(Normal: ini skrip milik Anda sendiri.)*
4. Tunggu ±30 detik sampai **“Eksekusi selesai”**. Buka **Log eksekusi** di bawah.
5. **CATAT SEKARANG** (hanya tampil sekali):
   ```
   🔐 AKSES DARURAT
      Nama pengguna : darurat
      Kata sandi    : xxxxxxxxxxxxxxxx
   ```
   Simpan di tempat aman (pengelola sandi / brankas kantor). Jangan difoto ke grup chat.

Setup otomatis membuat: folder **📁 SIAP SMPN 3 Kediri** di Google Drive (berisi database, folder Rekap, Kartu, Cadangan, Foto Siswa), seluruh sheet, rahasia keamanan, dan 4 pemicu otomatis (antrean notifikasi, keep-warm, cadangan harian, rekap bulanan).

> Aman diulang: menjalankan setup lagi **tidak** menimpa data atau sandi darurat.

### A4. (Opsional) Isi data contoh
Untuk mencoba tanpa menunggu data asli: pilih fungsi **`isiDataContoh`** → **Jalankan**. Log menampilkan akun contoh (guru, siswa, orang tua) beserta sandinya. **Hapus/nonaktifkan akun contoh sebelum dipakai sungguhan.**

### A5. Deploy sebagai Web App
1. Klik **Terapkan** (kanan atas) → **Deployment baru**.
2. Klik ikon ⚙️ di samping “Pilih jenis” → **Aplikasi web**.
3. Isi:
   - **Deskripsi:** `SIAP v1`
   - **Jalankan sebagai:** **Saya** (akun Anda)
   - **Yang memiliki akses:** **Siapa saja**
4. **Terapkan**. Salin **URL Aplikasi Web** (berakhiran `/exec`) → simpan di Notepad.

> Tes cepat: tempel URL itu di tab browser baru. Harus muncul teks JSON `"SIAP API aktif"`.

---

## BAGIAN B — Frontend (GitHub Pages)

### B1. Ekstrak ZIP & isi konfigurasi
1. Ekstrak **`siap-frontend.zip`** (klik kanan → *Extract All*). Hasilnya folder **`siap-smpn3-kediri`**.
2. Buka folder itu. Anda harus langsung melihat **`index.html`**, folder **`css`**, folder **`js`**.
   > 📌 **Folder `siap-smpn3-kediri` inilah folder kerja Anda** — tempat perintah `git init` dijalankan nanti. Jangan masuk lebih dalam, jangan naik satu level.
3. Buka `js/config.js` dengan Notepad dan ganti:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT_ANDA/exec',
   ```
   dengan URL `/exec` dari langkah A5 (tetap di dalam tanda kutip). Simpan.

### B2. Pasang Git
- **Windows:** <https://git-scm.com/download/win> → install dengan pengaturan default → buka **PowerShell** atau **Git Bash**.
- **Mac:** buka Terminal, ketik `git --version` (macOS menawarkan instalasi otomatis).
- **Linux:** `sudo apt install git`.

Cek: `git --version`

### B3. Buat akun & repository GitHub
1. Daftar di <https://github.com> (username menjadi bagian alamat situs: `username.github.io`).
2. Tombol **+** → **New repository** → nama: `siap` → pilih **Public** → **jangan** centang README/.gitignore/license → **Create repository**. Biarkan halaman petunjuk terbuka.

### B4. Identitas Git (sekali seumur komputer)
```bash
git config --global user.name "Nama Lengkap Anda"
git config --global user.email "email-akun-github@contoh.com"
```
(`user.name` bebas — hanya label riwayat, bukan username GitHub.)

### B5. Masuk ke folder kerja
Windows: buka folder `siap-smpn3-kediri` di File Explorer → klik address bar → ketik `powershell` → Enter.
Atau manual:
```bash
cd "C:\Users\NAMA\Downloads\siap-smpn3-kediri"
```
Verifikasi:
```powershell
dir        # Mac/Linux: ls -la
```
Wajib terlihat: **`index.html`**, folder **`css`**, folder **`js`**, `manifest.json`, `sw.js`, `icons`. Jika yang terlihat justru folder lain, Anda salah tingkat — masuk/keluar satu folder dulu. **Jangan lanjut** sebelum `index.html` terlihat.

### B6. Push pertama
Jalankan **satu per satu**:
```bash
git init
git add .
git commit -m "Upload pertama SIAP"
git branch -M main
git remote add origin https://github.com/USERNAME/siap.git
git push -u origin main
```
(Ganti `USERNAME`. Tanda titik pada `git add .` wajib.)

Saat diminta **Password**, tempel **Personal Access Token** — layar tampak kosong saat ditempel, itu normal; tekan Enter.

**Membuat token (jika diminta):**
1. <https://github.com/settings/tokens> → **Generate new token (classic)**.
2. Note: `git-push`, Expiration: 90 days, centang **repo** → **Generate token**.
3. Salin token `ghp_...` (hanya tampil sekali), paste sebagai password.

> Alternatif tanpa ketik perintah: **GitHub Desktop** (<https://desktop.github.com>) → *Add Local Repository* → pilih folder `siap-smpn3-kediri` → *Publish repository* (jadikan Public).

### B7. Aktifkan GitHub Pages
1. Di repo: **Settings** → **Pages**.
2. **Source:** Deploy from a branch → **Branch: `main` / `(root)`** → **Save**.
3. Tunggu 1–2 menit → muncul **“Your site is live at https://USERNAME.github.io/siap/”**. Centang **Enforce HTTPS**.
4. Buka alamat itu. Halaman **Selamat datang di SIAP** harus tampil.

> ⚠️ HTTPS wajib: kamera (pemindai QR) dan “Pasang ke layar utama” hanya bekerja di HTTPS.

---

## BAGIAN C — Pertama kali memakai SIAP

1. **Login darurat:** buka `https://USERNAME.github.io/siap/#/darurat` → masuk dengan `darurat` + sandi dari log setup.
2. **Pengaturan → Rotasi kredensial darurat:** ganti sandi darurat (≥12 karakter).
3. **Pengaturan → Pengaturan sekolah:** isi nama sekolah, tahun ajaran, semester, bulan awal semester, dan **zona waktu** (bawaan **WITA** untuk Bali; WIB/WIT tersedia) → Simpan. Zona waktu menentukan jam pada catatan absensi dan pesan notifikasi.
4. **Data Master → Akun → Tambah Admin/TU:** buat akun Tata Usaha (email + nama). Catat sandi awalnya, lalu **keluar** dan gunakan akun itu untuk pekerjaan harian.
5. **Data Master → Guru:** tambah guru (atau isi satu per satu). Isi *Mata pelajaran*, *Kelas diampu*, dan *Wali kelas*.
6. **Data Master → Siswa → Impor Excel/CSV:** pilih format **Excel (.xlsx)** (disarankan) atau CSV → **Unduh templat** → isi data mulai baris 2 → pilih berkas. Sistem menampilkan hasil **pindai dulu** (berapa baru, diperbarui, dilewati, bermasalah) sebelum menulis. NIS dan nomor WA boleh berformat angka maupun teks. Berkas **.xls** lama: simpan ulang sebagai .xlsx. Menu **Kontak (CRM) → Impor Excel/CSV** bekerja sama.
   *Punya data lama di Google Sheets?* pakai tab **Migrasi** (tempel URL spreadsheet lama).
7. **Data Master → Jadwal:** isi jadwal pelajaran (hari, jam, kelas, mapel, guru).
8. **Buat akun:** tab **Siswa → Buat akun** (siswa + orang tua, username = NIS) dan tab **Guru → Buat akun guru**. Unduh/cetak daftar kredensial — **hanya tampil sekali**. Pengguna wajib mengganti sandi saat masuk pertama.
9. **Kartu Pelajar** (menu **Kartu Pelajar**, dua tab):
   - **Desain & Pengaturan** (lakukan sekali): isi baris instansi/dinas, nama & alamat sekolah, judul, teks kaki; **unggah logo kiri, logo kanan, tanda tangan, dan cap/stempel** (PNG transparan paling rapi; cap boleh digabung dengan tanda tangan atau dipisah); pilih warna pita & aksen dan nomor yang dicetak (**NISN** bila terisi, atau NIS); atur **watermark** (sumber: logo kanan/kiri/gambar khusus, transparansi, ukuran, atau tombol **Hapus watermark**); atur **ukuran dan posisi tanda tangan & cap** dengan penggeser sampai tidak menimpa nama/NIP; atur **sisi belakang** (petunjuk absensi, tempat/tanggal, nama & NIP pejabat, QR pribadi). Pratinjau depan & belakang berubah langsung → **Simpan desain kartu**. Desain berlaku untuk kartu cetak dan kartu digital siswa.
   - **Cetak Kartu**: pilih kelas → centang siswa → pilih sisi (**Depan + Belakang** / Depan / Belakang) → **Cetak / Simpan PDF**. Kertas **A4**, 2 kolom (depan di kiri, belakang di kanan), ukuran CR80 85,6 × 54 mm, 5 baris per halaman. Di dialog cetak pilih *Simpan sebagai PDF* atau printer; matikan *Headers and footers*, skala **100%**.
   - **NISN** diisi per siswa di **Data Master → Siswa** (atau kolom `NISN` pada impor Excel/CSV).
   - **Foto siswa** diunggah dari **Data Master → Siswa → ✏️ Ubah → Unggah foto** (disimpan privat di Drive).
10. **Notifikasi WA (Fonnte):**
    1. Daftar di <https://fonnte.com>, hubungkan nomor WhatsApp sekolah (scan QR di Fonnte), salin **token**.
    2. SIAP → **Notifikasi WA → Konfigurasi**: tempel token, nyalakan saklar WhatsApp, **Cek perangkat**, kirim **pesan tes**, **Simpan**.
    3. Pastikan nomor WA orang tua terisi di Data Siswa. Sejak itu, siswa **Alpa/Sakit/Izin** otomatis memicu pesan ke orang tua.
11. **Foto profil:** menu **Pengaturan → Profil → Unggah foto** (semua peran). Foto dipotong persegi, disimpan privat di Drive, dan hanya dapat dilihat pemiliknya. Foto ini terpisah dari foto resmi siswa di kartu pelajar.
12. **Pasang di HP:** buka situs di Chrome/Safari → *Tambahkan ke layar utama* (atau tombol **Pasang** yang muncul).

### Alur harian
- **Guru:** Absensi → pilih kelas & mapel → scan kartu (scanner barcode USB, atau tombol 📷 kamera untuk QR) atau tandai manual → **Simpan Absensi**.
- **Siswa:** buka menu **Scan** → tunjukkan QR/kartu ke scanner kelas.
- **Orang tua:** Beranda menampilkan ringkasan, riwayat, dan pengaturan notifikasi.
- **TU:** Rekap → pilih bulan/kelas → **PDF** atau **Excel**.

---

## BAGIAN D — Memperbarui aplikasi

**Frontend (setelah mengubah berkas):** dari folder `siap-smpn3-kediri`
```bash
git add .
git commit -m "Deskripsi perubahan"
git push
```
Tunggu 1–2 menit, lalu **Ctrl+Shift+R** (muat ulang paksa). Jika masih versi lama, buka di jendela Incognito.

**Backend (setelah mengganti isi `.gs`):** Terapkan → **Kelola deployment** → ✏️ → **Versi: Versi baru** → **Terapkan**. URL `/exec` **tetap sama**, `config.js` tidak perlu diubah.

### Pembaruan ke versi 1.3.1 (dari 1.0 – 1.3)
Versi 1.3.1: pemindai QR kamera bekerja di semua peramban (pembaca QR bawaan); QR kartu belakang sedikit diperbesar.

*Isi versi 1.3 (tetap berlaku):*
Versi 1.3: pengaturan ukuran/posisi tanda tangan & cap, watermark khusus + hapus; (sejak 1.2) kartu depan-belakang + pengaturan desain, kolom NISN, zona waktu WITA, impor Excel, foto profil.
1. **Backend:** jika Anda memperbarui dari versi 1.2 atau lebih lama, ganti isi **semua berkas `.gs`** dan `appsscript.json` dengan versi terbaru (jika sudah di 1.3, **lewati langkah 1–3**: versi 1.3.1 hanya mengubah frontend) (`Kode`, `Keamanan`, `Absensi`, `DataMaster`, `Notifikasi`, `CRM`, `Migrasi`) → simpan. *(Tempel `appsscript.json` agar zona waktu pemicu menjadi Asia/Makassar.)*
2. Pilih fungsi **`setupAppEnvironment`** → **Jalankan** (aman diulang: hanya menambah kolom baru `Foto`/`NISN`; data & sandi tidak berubah; tidak membuat database baru).
3. **Terapkan → Kelola deployment → ✏️ → Versi baru → Terapkan.**
4. **Frontend:** ekstrak `siap-update-v1.3.1.zip`, salin **isi** folder `siap-smpn3-kediri` ke atas folder kerja Anda (pilih *Replace/Timpa*). ZIP pembaruan **tidak berisi `js/config.js`**, jadi URL Anda tidak tertimpa. Lalu:
   ```bash
   git add .
   git commit -m "Update v1.3.1"
   git push
   ```
5. Tunggu 1–2 menit, buka situs, tekan **Ctrl+Shift+R**.

---

## Troubleshooting cepat

| Gejala | Penyebab & solusi |
|---|---|
| Situs menampilkan **404 File not found** | `git init` dijalankan di folder yang salah. Masuk ke folder yang berisi `index.html` langsung, ulangi `git init … git push -u origin main --force` (`--force` menimpa isi repo lama yang salah). |
| Halaman polos tanpa warna | Folder `css/`/`js/` tidak ikut terunggah. Cek di GitHub apakah ada folder `css` dan `js`. |
| “Konfigurasi belum lengkap” | `GAS_URL` di `js/config.js` belum diisi. |
| “Tidak dapat terhubung ke server” | URL `/exec` salah, atau deployment belum “Siapa saja”. Tes URL di tab baru. |
| “Aksi tidak dikenal” / perilaku lama | Backend belum di-deploy **Versi baru** (lihat Bagian D). |
| `Password authentication is not supported` | Gunakan Personal Access Token (B6). |
| Muncul “Sesi berakhir” | Normal setelah 12 jam (staf) / 72 jam (siswa, ortu); masuk lagi. |
| “Terlalu banyak percobaan” | Akun terkunci 15 menit setelah 5× salah sandi. Tunggu, atau TU reset sandi. |
| Lupa sandi darurat | Editor Apps Script → jalankan fungsi `resetAksesDarurat` → lihat log. |
| WA tidak terkirim | Cek Notifikasi → **Gagal** (alasan tercantum) · token benar · perangkat Fonnte “connect” · nomor orang tua valid (08…). |
| Scan kamera: “peramban belum mendukung” / kamera tidak mau menyala | Versi 1.3.1+ memakai pembaca QR bawaan aplikasi sehingga jalan di Chrome/Edge/Firefox/Safari (komputer maupun HP). Syaratnya **HTTPS** dan **izin kamera** (klik ikon gembok di sebelah alamat → Kamera → Izinkan). Tutup aplikasi lain yang memakai kamera (Zoom/Meet). Arahkan ke **QR di sisi belakang kartu** atau QR di HP siswa (±10–20 cm, cahaya cukup). Barcode batang di sisi depan dibaca scanner USB. Alternatif: ketik NIS. |
| Excel diunduh sebagai CSV | Otorisasi Drive belum lengkap — jalankan ulang fungsi apa pun di editor & izinkan. CSV tetap dapat dibuka di Excel. |
| Respons pertama lambat (3–8 dtk) | Server “dingin”. Pemicu `keepWarm` menghangatkannya tiap 5 menit pada jam sekolah. |

---

## Catatan keamanan
- Token Fonnte dan rahasia lain disimpan di **Script Properties** Apps Script — tidak pernah di Sheets atau frontend.
- Sheet **Kredensial** hanya berisi *hash* sandi (bukan sandi) + garam; ditambah “pepper” rahasia di Script Properties. **Jangan membagikan akses edit spreadsheet database** kepada siapa pun selain pengelola.
- Foto siswa privat di Drive, dikirim lewat API hanya kepada pihak berwenang (admin/guru, siswa itu sendiri, orang tuanya).
- Kartu yang dilaporkan hilang langsung tidak berlaku; kartu pengganti memakai kode baru.
- Cadangan otomatis: salinan seluruh database ke folder **Cadangan** tiap pukul 02:00 (14 terakhir disimpan).

## Batas yang perlu diketahui
- Kuota email Gmail (±100/hari akun gratis, ±1.500 akun Workspace) → WhatsApp dijadikan kanal utama.
- Absensi tersimpan per bulan pada sheet `Absensi_YYYY-MM`, **1 baris = 1 sesi** (bukan 1 baris per siswa) agar tetap cepat di sekolah besar. Detail per siswa tersedia di **Rekap → 👁️** dan ekspor.
- Contoh isi awal desain kartu (instansi, alamat, pejabat) diambil dari contoh kartu SMP Negeri 3 Kediri, Tabanan; **ubah sesuai data resmi** di Kartu Pelajar → Desain & Pengaturan.
- Fitur scan wajah **tidak** disertakan pada versi ini (akses kamera di peramban dan pengenalan wajah terlalu berat untuk HP sekolah); QR/kartu barcode menutup celah titip absen.
