# Cheatsheet Backend BANAMOLY

> Modul utama diberi komentar `[CHEATSHEET]` pada setiap blok agar fungsi kode mudah dipelajari.

| File / bagian | Fungsi |
|---|---|
| `Database.mjs` — `DatabaseSync` | Membuka database SQLite bawaan Node.js. |
| `Database.mjs` — tabel `menu_items` | Menyimpan katalog menu. |
| `Database.mjs` — tabel `orders` | Menyimpan satu baris ringkasan per transaksi. |
| `Database.mjs` — tabel `order_items` | Menyimpan detail produk per transaksi. |
| `Database.mjs` — `listMenuItems` | READ katalog menu. |
| `Database.mjs` — `createMenuItem` | CREATE produk baru. |
| `Database.mjs` — `updateMenuItem` | UPDATE data produk. |
| `Database.mjs` — `deleteMenuItem` | DELETE permanen dari `menu_items`; detail transaksi lama tetap aman melalui `ON DELETE SET NULL`. |
| `Database.mjs` — `createOrder` | CREATE transaksi dan item dalam satu transaksi SQL. |
| `Database.mjs` — `getOrder` | READ transaksi dan itemnya. |
| `Database.mjs` — `updateOrder` | UPDATE pelanggan, alamat, kurir, jadwal, dan total. |
| `Database.mjs` — `listOrders` | READ seluruh transaksi terbaru untuk tabel owner. |
| `server.mjs` — `requireAdmin` | Membatasi endpoint CRUD dengan kunci admin. |
| `server.mjs` — `/api/menu` | Endpoint katalog publik. |
| `server.mjs` — `/api/admin/menu` | Endpoint CRUD menu owner. |
| `server.mjs` — `/api/admin/orders` | Endpoint tabel transaksi owner. |
| `server.mjs` — `/api/orders` | Endpoint checkout dan update pesanan pelanggan. |
| `server.mjs` — `/api/settings` | Mengirim jam dan tarif pengantaran dari `.env`. |
| `.env.example` | Contoh konfigurasi port, admin key, slot pengantaran, dan ongkir owner. |

## Penunjuk baris backend

- `Database.mjs` baris 1–17: import modul, folder data, dan koneksi SQLite.
- `Database.mjs` baris 19–72: struktur tiga tabel dan index.
- `Database.mjs` baris 75–90: seed tiga menu awal.
- `Database.mjs` baris 93–158: operasi CRUD menu.
- `Database.mjs` baris 161–178: simpan order dan rincian item.
- `Database.mjs` baris 181–216: baca, update, dan daftar order.
- `server.mjs` baris 1–37: konfigurasi server, pengantaran, admin key, dan validasi.
- `server.mjs` baris 39–63: endpoint menu dan panel owner.
- `server.mjs` baris 65–92: endpoint pembuatan pesanan.
- `server.mjs` baris 94–124: endpoint detail alamat, kurir, dan pembayaran.
- `server.mjs` baris 126–132: penyajian frontend build dan menjalankan server.
