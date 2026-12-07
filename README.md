# JelantahKu V2 — Website Prototype

Versi penyegaran dashboard JelantahKu dengan desain lebih jelas, login demo berbasis peran, monitoring IoT simulasi, pengelolaan penjemputan, transaksi, dan laporan dampak.

## 1. Fitur versi 2
- Login demo: Administrator, Mitra UMKM, dan Petugas.
- Dashboard ringkasan volume, nilai transaksi, penjemputan aktif, dan mitra.
- Grafik volume pengumpulan enam bulan.
- Monitoring beberapa wadah IoT (volume, kapasitas, kekeruhan, baterai) dengan simulasi sensor.
- Form permintaan penjemputan.
- Perubahan status penjemputan oleh admin/petugas.
- Otomatis membuat catatan transaksi saat penjemputan diubah menjadi Selesai.
- Database transaksi lokal, pencarian, filter periode, dan ekspor CSV.
- Daftar mitra dan laporan dampak.
- Layout responsif untuk desktop dan ponsel.

## 2. Akun demo
Semua akun menggunakan password: `jelantah123`

| Peran | Email |
|---|---|
| Administrator | admin@jelantahku.id |
| Mitra UMKM | mitra@jelantahku.id |
| Petugas | petugas@jelantahku.id |

Di halaman login, klik salah satu akun demo untuk mengisi email dan password secara otomatis.

## 3. Menjalankan di Visual Studio Code
1. Ekstrak ZIP.
2. Buka VSCode → File → Open Folder → pilih folder `JelantahKu-V2`.
3. Install extension **Live Server** (Ritwick Dey), jika belum ada.
4. Buka `index.html`.
5. Klik **Go Live** di kanan bawah.
6. Browser akan membuka alamat lokal, biasanya `http://127.0.0.1:5500`.

Alternatif tanpa Live Server, dari terminal di folder proyek:
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000`.

## 4. Mengunggah versi baru ke GitHub Pages
Karena repository GitHub kamu sudah ada:
1. Buka folder `JelantahKu-V2`.
2. Masuk repository `https://github.com/hafidarrassyid-netizen/Jelantahku`.
3. Pilih **Add file → Upload files**.
4. Upload dan timpa file `index.html`, `style.css`, `app.js`, dan `README.md` yang lama.
5. Klik **Commit changes**.
6. GitHub Pages akan melakukan deployment ulang dari branch `main` dan folder `/ (root)`.
7. Tunggu beberapa menit, lalu refresh website. Jika tampilan lama masih muncul, coba hard refresh `Ctrl + F5` atau buka jendela Incognito.

Jangan mengunggah ZIP sebagai satu file. Unggah isi folder proyek secara langsung agar `index.html` berada di root repository.

## 5. Database dan batas prototipe
Versi ini memakai browser `LocalStorage` sebagai database demo:
- Data transaksi, penjemputan, dan pembacaan sensor tersimpan pada browser/perangkat yang digunakan.
- Data akan tetap ada ketika halaman ditutup dan dibuka lagi pada browser yang sama.
- Data tidak otomatis tersinkron antara HP, laptop, atau akun berbeda.
- Login merupakan login demonstrasi sisi frontend, bukan autentikasi aman untuk layanan produksi.
- Sensor masih simulasi, belum terhubung ke ESP32 atau sensor fisik.
- Belum ada backend/API, pembayaran digital, notifikasi WhatsApp, atau integrasi peta/rute.

Untuk penggunaan multiuser dan data sungguhan, perlu menambahkan backend/database cloud (misalnya Supabase atau Firebase), autentikasi server, kebijakan akses, dan API untuk ESP32. Jangan menyimpan password, API secret, atau data pribadi pelanggan di source code publik.

## 6. Angka asumsi proposal
- Harga pembelian contoh: Rp6.000/liter.
- Estimasi biodiesel: rasio ilustratif 5 liter jelantah menjadi 1 liter biodiesel.
Nilai tersebut mengikuti asumsi ide proposal dan perlu divalidasi melalui survei serta pengujian lapangan.
