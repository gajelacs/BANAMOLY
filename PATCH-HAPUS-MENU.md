# Patch: Nonaktif Menu menjadi Hapus Permanen

Patch ini mengubah aksi menu owner dari soft delete (mengubah `active = 0`) menjadi hard delete (menghapus baris dari `menu_items`).

## File yang diubah

### 1. `frontend/src/app.jsx`
- Baris 740: state form tidak lagi menyimpan pilihan `active`.
- Baris 765 dan 768: saat edit/reset, form tidak lagi memiliki properti `active`.
- Baris 781–789: fungsi `removeMenu` menampilkan konfirmasi hapus permanen dan memanggil endpoint DELETE.
- Baris 807 (pada versi lama): hapus seluruh label checkbox `admin-active-toggle` yang sebelumnya bertuliskan `Tampilkan menu di katalog pelanggan`.
- Baris 809: tombol aksi disederhanakan menjadi `Hapus`.

### 2. `backend/Database.mjs`
- Baris 111: produk baru selalu dibuat aktif (`1`); tidak ada lagi opsi membuat menu nonaktif dari form.
- Baris 115: komentar fungsi update menjelaskan bahwa menu yang diedit otomatis aktif.
- Baris 125: `active: true`, sehingga menu lama yang berstatus nonaktif akan aktif kembali jika diedit.
- Baris 133–136: ganti soft delete dengan `DELETE FROM menu_items WHERE id = ?`.

### 3. `backend/server.mjs`
- Baris 59–62: endpoint DELETE mengirim pesan `Menu berhasil dihapus dari katalog.` dan bukan `Menu berhasil dinonaktifkan.`

### 4. `frontend/src/app.css`
- Hapus aturan `.admin-active-toggle` lama (baris 1697 pada versi sebelum patch), karena checkbox status sudah dihilangkan dari form.

## Riwayat transaksi

Tidak perlu mengubah skema database. Tabel `order_items` sudah memiliki:

`FOREIGN KEY(menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL`

Saat menu dihapus, `menu_item_id` pada detail order menjadi `NULL`, tetapi nama produk, detail, jumlah, harga satuan, dan total baris pesanan tetap tersimpan.

## Catatan data lama

Menu yang sebelumnya sudah berstatus `Nonaktif` tidak dihapus otomatis. Menu tersebut tetap terlihat di tabel admin agar owner dapat menekan **Hapus** untuk menghapusnya secara permanen. Menu yang baru ditambahkan atau diedit akan selalu aktif.

## Setelah mengganti file

1. Simpan/backup `backend/data/banamoly.sqlite` jika berisi transaksi yang ingin dipertahankan.
2. Ganti file yang diperbarui dari ZIP ke proyek lokal.
3. Restart backend (`Ctrl+C`, lalu `npm run dev`).
4. Refresh browser admin dan pelanggan.
