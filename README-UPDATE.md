# BANAMOLY - Panduan Update PWA, Keranjang, CRUD, dan Database

## 1. Kebutuhan versi Node.js

Backend memakai modul SQLite bawaan `node:sqlite`. Gunakan **Node.js 22.13.0 atau lebih baru**.

Periksa versi:

```bash
node -v
npm -v
```

Jika Node.js masih di bawah 22.13.0, perbarui ke Node.js 22 LTS atau versi lebih baru sebelum menjalankan backend.

## 2. File yang ditambahkan atau diperbarui

- `backend/Database.mjs` : membuat database SQLite dan tabel `menu_items`, `orders`, `order_items`.
- `backend/server.mjs` : API menu, CRUD owner, transaksi, dan konfigurasi pengantaran.
- `backend/.env.example` : contoh kunci admin dan jam pengantaran.
- `backend/data/` : folder database; file `.sqlite` dibuat otomatis saat backend pertama kali dijalankan.
- `frontend/src/app.jsx` : UI, CRUD menu, keranjang, validasi telepon, checkout, dan PWA install prompt.
- `frontend/src/app.css` : styling panel admin, keranjang, pengantaran, dan foto section Home.
- `frontend/src/main.jsx` : registrasi Service Worker.
- `frontend/public/manifest.webmanifest` : identitas aplikasi PWA.
- `frontend/public/service-worker.js` : cache shell dan aset statis; endpoint API tidak di-cache.
- `frontend/public/offline.html` : tampilan saat perangkat offline.
- `frontend/public/icons/` : ikon aplikasi PWA.

## 3. Terminal: instalasi pertama kali

Buka dua terminal terpisah di VS Code.

### Terminal 1 - Backend

Windows PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
notepad .env
npm install
npm run dev
```

macOS / Linux:

```bash
cd backend
cp .env.example .env
nano .env
npm install
npm run dev
```

Di file `backend/.env`, ubah setidaknya:

```env
BANAMOLY_ADMIN_KEY=buat-kunci-rahasia-owner-yang-kuat
OWNER_DELIVERY_HOURS=09:00-17:00 WIB
OWNER_DELIVERY_SLOTS=09:00-11:00,11:00-13:00,13:00-15:00,15:00-17:00
OWNER_DELIVERY_FEE=8000
```

Jangan membagikan file `.env`. Panel admin tidak akan aktif sampai `BANAMOLY_ADMIN_KEY` diisi. Jangan membagikan file `.env`.

### Terminal 2 - Frontend

```bash
cd frontend
npm install
npm run dev
```

Buka alamat Vite yang muncul di terminal, biasanya `http://localhost:5173`.

### Menjalankan versi build / produksi lokal

Setelah konfigurasi dan instalasi selesai:

```bash
cd frontend
npm run build
```

Kemudian jalankan backend untuk menyajikan folder `frontend/dist`:

```bash
cd backend
npm start
```

Buka `http://localhost:4000`.

## 4. Dua interface: pelanggan dan admin

Website sekarang memiliki dua alamat interface dengan desain Order yang sama:

| Interface | URL lokal | Hak akses |
|---|---|---|
| Pelanggan | `http://localhost:5173/` | Melihat menu, memilih Signature/DIY, menyimpan keranjang, dan checkout. Tidak menampilkan tombol CRUD. |
| Admin/owner | `http://localhost:5173/admin` | Menampilkan halaman Order dengan desain yang sama, ditambah tombol **Kelola menu & data pesanan**. |

Untuk versi produksi yang disajikan backend, gunakan `http://localhost:4000/` untuk pelanggan dan `http://localhost:4000/admin` untuk admin.

Langkah CRUD owner:

1. Buka URL admin `/admin`.
2. Klik **Kelola menu & data pesanan**.
3. Masukkan nilai `BANAMOLY_ADMIN_KEY` dari `backend/.env`.
4. Pada tab **CRUD Menu**, owner dapat menambah, membaca, mengubah, dan menghapus menu secara permanen.
5. Isi foto dengan path publik, misalnya `/images/signature-lotus.webp`.
6. Menu yang ditambahkan atau diedit selalu berstatus aktif dan tampil pada interface pelanggan di Halaman 1 dan Halaman 2. Tombol **Hapus** menghapus produk dari tabel `menu_items`; rincian transaksi lama tetap tersimpan dan relasi produknya menjadi `NULL`.

**Sinkronisasi:** admin dan pelanggan membaca menu dari database yang sama melalui `GET /api/menu`. Setelah CRUD, katalog di browser pelanggan diperbarui otomatis setiap 3 detik selama tab terbuka/aktif. API menu tidak disimpan oleh Service Worker sehingga perubahan tidak tertahan cache offline.

**Keamanan:** endpoint perubahan data berada di `/api/admin/*` dan dilindungi header `x-admin-key`. Tombol CRUD hanya dirender di interface `/admin`, sedangkan backend tetap memvalidasi kunci admin. Proteksi satu kunci cocok untuk prototipe/tugas kuliah; untuk website publik, gunakan autentikasi akun dan sesi server-side.

## 5. Database dan alur transaksi

Database SQLite dibuat otomatis di `backend/data/banamoly.sqlite`.

- `menu_items`: katalog produk dan harga.
- `orders`: satu baris ringkasan untuk setiap pesanan pelanggan.
- `order_items`: rincian produk, jumlah, harga satuan, dan total per item.

Alur checkout:

1. Pelanggan menambahkan produk ke keranjang.
2. Keranjang otomatis disimpan di browser menggunakan `localStorage`.
3. Tombol Checkout mengirim data ke `POST /api/orders`.
4. Backend menyimpan pesanan dan detail item ke tabel SQLite.
5. Pelanggan mengisi identitas, alamat, pengantaran, dan QRIS.
6. Backend memperbarui transaksi melalui `PATCH /api/orders/:id`.
7. Owner melihat transaksi pada panel **Kelola toko → Data Pesanan**.

WhatsApp tidak lagi dipakai sebagai tombol konfirmasi checkout.

## 6. Pengantaran owner dan Gojek

Ubah jam dan slot pada `backend/.env`:

- `OWNER_DELIVERY_HOURS`: keterangan jam operasional.
- `OWNER_DELIVERY_SLOTS`: daftar pilihan slot, dipisahkan koma.
- `OWNER_DELIVERY_FEE`: biaya pengantaran oleh owner dalam Rupiah.

Opsi Gojek/GoSend mencatat pilihan kurir pada database. Integrasi pemesanan kurir langsung ke API Gojek belum termasuk; ongkir Gojek dibayar sesuai tarif aplikasi/driver dan tidak masuk ke total pembayaran Banamoly.

## 7. PWA dan pengujian offline

PWA dapat diuji pada `localhost`. Untuk domain publik, website wajib memakai HTTPS.

```bash
cd frontend
npm run build
npm run preview
```

Buka website, lalu Chrome DevTools → **Application**:

- Manifest: nama, ikon, dan mode aplikasi.
- Service Workers: status service worker.
- Cache Storage: aset yang tersimpan.

Lighthouse → kategori PWA dapat digunakan untuk audit tambahan. Setelah mengubah daftar cache di `service-worker.js`, naikkan versi `CACHE_NAME` (misalnya `banamoly-shell-v2`) agar browser mengunduh cache baru.

Pada iPhone/iPad, instalasi dapat dilakukan dari Safari → Share → Add to Home Screen.

Offline mode hanya menyimpan tampilan dasar dan aset statis. Checkout, pembaruan database, Google Maps, dan pembayaran QRIS tetap membutuhkan internet.

## 8. Kustomisasi foto fade pada Halaman 1

Buka `frontend/src/app.jsx`, cari `HOME_SECTION_IMAGES`.

```js
const HOME_SECTION_IMAGES = {
  hero: '/images/banamoly-packaging.webp',
  story: '/images/banamoly-pixel-banana-hug.gif',
  build: '/images/signature-lotus.webp',
  menu: '/images/signature-oreo.webp',
  about: '/images/banana-base.webp',
  intro: '/images/signature-chocolate.webp',
  closing: '/images/banamoly-packaging.webp'
};
```

Letakkan foto baru di `frontend/public/images/`, lalu ubah path di object tersebut. CSS `home-photo-fade` membuat gambar lebih terlihat di kanan dan memudar ke kiri. Warna overlay dan posisi foto dapat dikustomisasi di `frontend/src/app.css` pada selector `.home-photo-fade::before`.

## 9. Hal yang masih perlu diisi owner

- Google Maps API Key pada konstanta `GOOGLE_MAPS_API_KEY` di `frontend/src/app.jsx`.
- Foto QRIS di `frontend/public/images/qris-banamoly.png`.
- Foto glaze dan topping bila ingin mengganti emoji/fallback dengan foto.
- Informasi kontak, alamat, Instagram, TikTok, dan identitas usaha pada `BRAND_INFO`.
- Harga base, glaze, topping pada `PRICING` di `frontend/src/app.jsx` dan konstanta `DIY_PRICE` di `backend/server.mjs`. Kedua bagian harus disamakan jika harga DIY berubah.

## 10. Catatan sebelum produksi

- Ganti kunci admin default dan jangan commit file `.env`.
- Gunakan HTTPS.
- Atur backup berkala untuk `backend/data/banamoly.sqlite`.
- Verifikasi nominal QRIS dan kebijakan ongkir.
- Proteksi admin berbasis satu kunci merupakan mekanisme sederhana, bukan sistem akun multi-user.
- Status pembayaran pada versi ini dicatat sebagai menunggu pembayaran; verifikasi pembayaran otomatis belum terhubung ke penyedia QRIS.
