# Cheatsheet Frontend BANAMOLY

> Kode baru dan blok penting diberi komentar `[CHEATSHEET]` agar fungsi bagian kode terlihat langsung di editor.

| File / bagian | Fungsi |
|---|---|
| `src/app.jsx` — `BRAND_INFO` | Kontak, alamat, jam buka, produsen, tahun berdiri, dan media sosial. |
| `src/app.jsx` — `PRICING` | Harga banana pudding base, glaze, topping, dan harga cadangan signature. |
| `src/app.jsx` — `PRODUCT_IMAGES` | Path foto produk, glaze, topping, dan signature. |
| `src/app.jsx` — `HOME_SECTION_IMAGES` | Path gambar latar tiap section Home; ubah path di sini untuk kustomisasi. |
| `src/app.jsx` — `Header` | Navigasi Home, Our Menu, About Us, Order Now, dan tombol instalasi PWA. |
| `src/app.jsx` — `HomePage` | Halaman 1; section Our Menu membaca menu aktif dari database. |
| `src/app.jsx` — `OrderPage` | Halaman 2; pilihan Signature/DIY, jumlah, dan penambahan produk ke keranjang. |
| `src/app.jsx` — `AdminPanel` | Form CRUD menu dan tabel pesanan untuk owner. |
| `src/app.jsx` — `PaymentPage` | Halaman 3; input nomor telepon angka, alamat, pilihan pengantaran, dan QRIS. |
| `src/app.jsx` — `SuccessPage` | Ringkasan transaksi tersimpan tanpa konfirmasi WhatsApp. |
| `src/app.jsx` — `App` | State global, auto-save keranjang, API fetch, checkout, dan PWA install prompt. |
| `src/app.css` — `.home-photo-fade` | Efek gambar background terlihat di kanan lalu memudar ke kiri. |
| `src/app.css` — `.admin-*` | Tampilan panel CRUD dan tabel transaksi owner. |
| `src/app.css` — `.cart-*` | Tampilan keranjang tersimpan, jumlah item, hapus, dan total. |
| `src/app.css` — `.delivery-*` | Pilihan pengantaran owner/Gojek dan slot waktu. |
| `src/main.jsx` | Titik masuk React dan registrasi Service Worker. |
| `public/manifest.webmanifest` | Nama, ikon, warna, dan mode aplikasi PWA. |
| `public/service-worker.js` | Cache halaman dan gambar; API sengaja tidak disimpan offline. |
| `public/offline.html` | Halaman fallback saat koneksi tidak tersedia. |


## Dua interface: pelanggan dan owner

- **Interface pelanggan:** buka `http://localhost:5173/` saat Vite berjalan. Pelanggan dapat melihat Home, memilih menu Signature/DIY, menyimpan keranjang, dan checkout. Tidak ada tombol CRUD atau akses panel owner.
- **Interface owner/admin:** buka `http://localhost:5173/admin`. URL ini menampilkan halaman Order dengan desain dan fitur pemesanan yang sama, ditambah tombol **Kelola menu & data pesanan**. Owner harus memasukkan `BANAMOLY_ADMIN_KEY` dari `backend/.env` sebelum CRUD dapat digunakan.
- **Produksi:** jika frontend sudah di-build dan disajikan oleh backend, gunakan `http://localhost:4000/` untuk pelanggan dan `http://localhost:4000/admin` untuk owner.
- **Sinkronisasi menu:** kedua interface membaca endpoint publik `/api/menu` yang sama. Setelah admin menambah, mengedit, atau menghapus menu, halaman pelanggan memperbarui katalog otomatis melalui polling setiap 3 detik saat tab aktif.
- **Keamanan:** endpoint perubahan data berada di `/api/admin/*` dan dilindungi header `x-admin-key`. Menyembunyikan tombol CRUD di browser pelanggan bukan satu-satunya pengaman; backend tetap memeriksa kunci admin.

## Penunjuk bagian `src/app.jsx`

Nomor baris dapat berubah jika kode diedit. Gunakan nama komponen dan komentar `[CHEATSHEET]` sebagai penunjuk utama.

- `BRAND_INFO`, `PRICING`, `PRODUCT_IMAGES`: identitas bisnis, harga DIY, dan path foto.
- `Header`, `HomePage`: navigasi dan seluruh section Halaman 1.
- `OrderPage`: katalog Signature, pembuat DIY, keranjang, dan tombol CRUD khusus interface admin.
- `AdminPanel`: autentikasi owner, CRUD menu, dan tabel pesanan.
- `PaymentPage`, `SuccessPage`: detail pengiriman, QRIS, penyimpanan transaksi, dan ringkasan berhasil.
- `App`: deteksi route `/admin`, state bersama, polling menu, keranjang, checkout, dan navigasi.

