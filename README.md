# BANAMOLY - Banana Pudding Website

**A little banana happiness, made just for you!**

BANAMOLY merupakan website pemesanan banana pudding yang dikembangkan untuk memudahkan pelanggan dalam melihat produk, memilih varian rasa, meracik pudding sendiri, hingga melakukan pemesanan secara online.

Website ini dilengkapi dengan fitur pemesanan, keranjang belanja, checkout, pilihan pengantaran, pembayaran QRIS, serta dashboard owner untuk mengelola produk dan memantau pesanan.

---

## 1. Fitur Utama

### Home Page
- Tampilan beranda dengan identitas brand BANAMOLY.
- Informasi dan cerita perjalanan bisnis.
- Menampilkan produk unggulan.
- Informasi kontak dan media sosial.

### Product & Menu
- Menampilkan berbagai varian Signature Banana Pudding.
- Pilihan Lotus Signature, Oreo Signature, dan Chocolate Signature.
- Menampilkan foto, deskripsi, dan harga produk.
- Data menu diambil dari database.

### DIY Banana Pudding
Pelanggan dapat meracik pudding sesuai selera dengan memilih:
- Base Classic Banana Pudding.
- Pilihan glaze: Strawberry, Chocolate, dan Vanilla.
- Pilihan topping: Oreo, Lotus, Meses, Keju, dan Cokelat.
- Perhitungan harga otomatis berdasarkan pilihan pelanggan.

### Shopping Cart
- Menambahkan produk ke keranjang.
- Mengatur jumlah produk.
- Menghapus produk dari keranjang.
- Menghitung subtotal dan total pesanan.
- Menyimpan keranjang menggunakan Local Storage.

### Checkout & Delivery
- Formulir nama dan nomor telepon pelanggan.
- Pemilihan lokasi pengantaran melalui Google Maps.
- Input detail alamat dan patokan.
- Pilihan pengantaran oleh Banamoly atau Gojek/GoSend.
- Pilihan jadwal pengantaran.
- Perhitungan ongkos kirim.

### Payment
- Menampilkan QRIS Banamoly.
- Instruksi pembayaran kepada pelanggan.
- Ringkasan pesanan dan total pembayaran.
- Konfirmasi penyimpanan pesanan.

### Admin Dashboard
- Login menggunakan kunci admin.
- Create, Read, Update, Delete (CRUD) menu.
- Menambahkan produk baru.
- Mengubah nama, deskripsi, harga, dan foto produk.
- Menghapus menu dari katalog.
- Melihat daftar transaksi pelanggan.
- Melihat informasi dan detail pesanan.

---

## 2. Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Frontend | React.js 18 |
| Build Tool | Vite 6 |
| Styling | CSS |
| Backend | Node.js 22+ |
| Server Framework | Express.js 4 |
| Database | SQLite |
| Maps | Google Maps JavaScript API |
| Storage | Local Storage |

---

## 3. Struktur Folder

```text
BANAMOLY/
│
├── backend/
│   ├── server.mjs
│   ├── Database.mjs
│   ├── package.json
│   └── data/
│       └── banamoly.sqlite
│
├── frontend/
│   ├── public/
│   │   └── images/
│   │
│   ├── src/
│   │   ├── app.jsx
│   │   ├── app.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

**Keterangan:**
- `backend/` berisi server dan pengelolaan database.
- `frontend/` berisi tampilan dan interaksi website.
- `public/images/` menyimpan aset gambar produk dan website.
- `Database.mjs` mengatur pembuatan tabel dan operasi database.
- `server.mjs` menangani API dan komunikasi frontend dengan database.
- `banamoly.sqlite` merupakan database SQLite yang dibuat otomatis ketika backend dijalankan.

---

## 4. Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan sudah menginstal:

- Node.js versi 22.13.0 atau lebih baru.
- npm.
- Visual Studio Code.
- Browser Google Chrome atau browser modern lainnya.

Periksa versi Node.js:

```bash
node -v
npm -v
```

---

## 5. Instalasi dan Menjalankan Aplikasi

### A. Menjalankan Backend

Buka terminal pertama pada Visual Studio Code.

Masuk ke direktori backend:

```bash
cd backend
```

Instal dependencies:

```bash
npm install
```

Jalankan backend:

```bash
npm run dev
```

Backend berjalan pada:

```text
http://localhost:4000
```

### B. Menjalankan Frontend

Buka terminal kedua pada Visual Studio Code.

Masuk ke direktori frontend:

```bash
cd frontend
```

Instal dependencies:

```bash
npm install
```

Jalankan frontend:

```bash
npm run dev
```

Website dapat diakses melalui:

```text
http://localhost:5173
```

**Catatan:** Frontend menggunakan konfigurasi Vite Proxy untuk menghubungkan request `/api` ke backend `http://localhost:4000`.

---

## 6. Database

BANAMOLY menggunakan SQLite sebagai sistem penyimpanan data.

Database dibuat secara otomatis ketika backend pertama kali dijalankan.

Terdapat tiga tabel utama:

| Tabel | Fungsi |
|---|---|
| `menu_items` | Menyimpan informasi produk, harga, kategori, dan status menu. |
| `orders` | Menyimpan informasi transaksi, pelanggan, alamat, dan pengantaran. |
| `order_items` | Menyimpan rincian produk dalam setiap transaksi. |

Database disimpan pada:

```text
backend/data/banamoly.sqlite
```

Penggunaan SQLite memungkinkan pengelolaan data menu dan transaksi tanpa memerlukan instalasi database server terpisah.

---

## 7. API Backend

Backend menyediakan beberapa endpoint untuk menghubungkan frontend dengan database.

### Public API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/menu` | Mengambil daftar menu aktif. |
| GET | `/api/settings` | Mengambil konfigurasi pengantaran. |
| POST | `/api/orders` | Membuat pesanan baru. |
| PATCH | `/api/orders/:id` | Memperbarui informasi pesanan. |

### Admin API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/admin/menu` | Melihat seluruh data menu. |
| POST | `/api/admin/menu` | Menambahkan menu baru. |
| PATCH | `/api/admin/menu/:id` | Memperbarui data menu. |
| DELETE | `/api/admin/menu/:id` | Menghapus menu. |
| GET | `/api/admin/orders` | Melihat seluruh transaksi. |

Endpoint admin menggunakan autentikasi melalui header `x-admin-key`.

---

## 8. Konfigurasi Website

Beberapa konfigurasi dapat disesuaikan melalui file berikut:

| File | Kegunaan |
|---|---|
| `frontend/src/app.jsx` | Informasi brand, harga, menu, dan konfigurasi tampilan. |
| `frontend/src/app.css` | Pengaturan desain dan tampilan website. |
| `frontend/vite.config.js` | Konfigurasi development server dan API proxy. |
| `backend/server.mjs` | Pengaturan server dan API backend. |
| `backend/Database.mjs` | Pengelolaan database SQLite. |

### Google Maps API

Website menggunakan Google Maps JavaScript API untuk membantu pelanggan menentukan lokasi pengantaran.

API Key perlu dikonfigurasi pada bagian `GOOGLE_MAPS_API_KEY` di `frontend/src/app.jsx`.

### QRIS

Letakkan gambar QRIS pada:

```text
frontend/public/images/qris-banamoly.png
```

Pastikan nama file sesuai dengan konfigurasi aplikasi.

---

## 9. Build Frontend

Untuk membuat versi production frontend, jalankan:

```bash
cd frontend
npm run build
```

Hasil build akan tersimpan di:

```text
frontend/dist/
```

Untuk menjalankan versi production, backend dan frontend perlu dikonfigurasi sesuai lingkungan hosting yang digunakan.

---

## 10. Catatan Pengembangan

Beberapa hal yang perlu diperhatikan:

- Kunci admin harus disimpan sebagai environment variable dan tidak boleh diunggah ke repository publik.
- Google Maps API Key perlu dibatasi penggunaannya.
- Database SQLite perlu disimpan secara persisten agar data transaksi tidak hilang.
- Pembayaran QRIS pada aplikasi menggunakan instruksi pembayaran manual.
- Pengantaran Gojek/GoSend belum terintegrasi dengan API otomatis.

---

## 11. Pengembang

**BANAMOLY - Banana Pudding Website**

Developed as a Full-Stack Website Project.

**Technology Stack:** React.js, Vite, Node.js, Express.js, and SQLite.

---

**BANAMOLY;**
*A little banana happiness, made just for you!<3*
