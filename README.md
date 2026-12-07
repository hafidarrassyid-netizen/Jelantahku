# JelantahKu — Website Prototype

Prototipe dashboard aplikasi mitra JelantahKu berdasarkan ide proposal PKM.

## Fitur
- Dashboard ringkasan volume, estimasi pendapatan, status wadah, dan potensi biodiesel.
- Monitoring wadah pintar dengan simulasi volume dan indikator kekeruhan.
- Formulir permintaan penjemputan.
- Riwayat transaksi dan ekspor CSV.
- Estimasi dampak biodiesel dengan rasio 5 liter jelantah : 1 liter biodiesel.
- Penyimpanan data demo menggunakan LocalStorage browser.

## Menjalankan di Visual Studio Code

### Cara 1 — Live Server (disarankan)
1. Ekstrak file ZIP ini.
2. Buka Visual Studio Code.
3. Pilih **File → Open Folder**, lalu pilih folder `JelantahKu-VSCode`.
4. Buka menu **Extensions** (`Ctrl+Shift+X`).
5. Cari ekstensi **Live Server** (Ritwick Dey), lalu install.
6. Buka `index.html`.
7. Klik tombol **Go Live** di kanan bawah VS Code.
8. Browser akan terbuka, biasanya pada alamat `http://127.0.0.1:5500`.

### Cara 2 — Tanpa ekstensi
Jika Python sudah terpasang:
1. Buka terminal VS Code (**Terminal → New Terminal**).
2. Pastikan terminal berada di folder proyek.
3. Jalankan:
   ```bash
   python -m http.server 8000
   ```
4. Buka browser dan kunjungi `http://localhost:8000`.

## Membuka dari perangkat lain dalam satu jaringan Wi-Fi (LAN)
Ini membuat website dapat dibuka dari HP/laptop lain yang tersambung ke Wi-Fi yang sama. Ini **bukan** berarti website sudah tersedia untuk seluruh internet.

### Dengan Python
1. Jalankan server dengan:
   ```bash
   python -m http.server 8000 --bind 0.0.0.0
   ```
2. Di Windows, buka Command Prompt dan jalankan `ipconfig`.
3. Cari alamat **IPv4 Address** pada adaptor Wi-Fi, misalnya `192.168.1.8`.
4. Dari perangkat lain pada Wi-Fi yang sama, buka `http://192.168.1.8:8000` (ganti dengan IP komputer Anda).
5. Jika tidak bisa dibuka, izinkan Python melalui Windows Firewall untuk jaringan Private dan pastikan kedua perangkat berada pada jaringan yang sama.

### Dengan Live Server
Buat atau edit `.vscode/settings.json`:
```json
{
  "liveServer.settings.host": "0.0.0.0",
  "liveServer.settings.port": 5500
}
```
Kemudian jalankan **Go Live**, cari IPv4 komputer, dan akses `http://IP-KOMPUTER:5500` dari perangkat lain pada jaringan yang sama.

## Struktur folder
```text
JelantahKu-VSCode/
├── index.html
├── style.css
├── app.js
└── README.md
```

## Mengubah data demo
- Nilai awal volume, kapasitas, kualitas, dan transaksi ada di `DEFAULT_STATE` pada `app.js`.
- Harga simulasi Rp6.000/liter dihitung pada fungsi `renderDashboard()`.
- Tombol **Simulasikan pembacaan sensor** mengubah volume dan kualitas secara acak.
- Data jadwal tersimpan pada LocalStorage browser yang sedang digunakan.

## Catatan penting: batas prototipe
Website ini merupakan prototipe frontend:
- Sensor belum terhubung ke perangkat IoT fisik.
- Nilai volume dan kekeruhan masih berupa simulasi.
- Formulir penjemputan tersimpan di browser, belum terkirim ke petugas.
- Belum ada akun/login, database online, API, pembayaran digital, atau integrasi WhatsApp.
- LocalStorage hanya menyimpan data pada browser/perangkat yang sama.

Untuk operasional nyata, tahap berikutnya adalah menambahkan backend/API, database, autentikasi, dashboard admin/petugas, serta integrasi perangkat IoT Wi-Fi/GSM.

## Catatan angka proposal
Harga Rp6.000/liter, asumsi volume mitra 40 liter/bulan, dan rasio konversi 5:1 ditampilkan sebagai angka simulasi sesuai dokumen ide proposal. Angka tersebut tetap perlu divalidasi melalui survei, uji mutu, dan uji lapangan sebelum digunakan sebagai data operasional.
