// [CHEATSHEET] Server API Banamoly: menghubungkan frontend, CRUD menu, dan database pesanan.
import express from 'express'; // [CHEATSHEET] Framework untuk membuat endpoint HTTP.
import path from 'node:path'; // [CHEATSHEET] Membaca folder frontend hasil build.
import { fileURLToPath } from 'node:url'; // [CHEATSHEET] Menentukan lokasi folder backend.
import { createOrder, getOrder, getMenuItem, updateOrder, listOrders, listMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from './Database.mjs'; // [CHEATSHEET] Mengambil fungsi database.

const __dirname = path.dirname(fileURLToPath(import.meta.url)); // [CHEATSHEET] Folder tempat server.mjs berada.
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch (error) { if (error.code !== 'ENOENT') throw error; } // [CHEATSHEET] Membaca konfigurasi lokal dari backend/.env jika tersedia.

const app = express(); // [CHEATSHEET] Membuat aplikasi Express.
const PORT = Number(process.env.PORT) || 4000; // [CHEATSHEET] Port server API.
const frontendDist = path.resolve(__dirname, '../frontend/dist'); // [CHEATSHEET] Folder hasil build Vite untuk produksi.
app.use(express.json({ limit: '1mb' })); // [CHEATSHEET] Membaca request body JSON.

const configuredOwnerFee = Number(process.env.OWNER_DELIVERY_FEE); // [CHEATSHEET] Membaca ongkir owner dari environment.
const DELIVERY_SETTINGS = { // [CHEATSHEET] Jam antar dan tarif yang dapat diubah melalui file .env.
  ownerHours: process.env.OWNER_DELIVERY_HOURS || '09:00–17:00 WIB',
  ownerSlots: (process.env.OWNER_DELIVERY_SLOTS || '09:00-11:00,11:00-13:00,13:00-15:00,15:00-17:00').split(',').map((slot) => slot.trim()).filter(Boolean),
  ownerFee: Number.isFinite(configuredOwnerFee) ? Math.max(0, configuredOwnerFee) : 8000,
  gojekNote: 'Ongkir mengikuti tarif aplikasi Gojek/GoSend dan dibayarkan sesuai instruksi driver.'
};
const ADMIN_KEY = process.env.BANAMOLY_ADMIN_KEY || ''; // [CHEATSHEET] Kunci admin wajib diatur pada backend/.env.
const DIY_PRICE = { base: 15000, glazes: { strawberry: 3000, chocolate: 3500, vanilla: 2500 }, toppings: { oreo: 3000, lotus: 4000, meses: 2000, cheese: 3000, chocolate: 3000 } }; // [CHEATSHEET] Harga DIY di server menjadi acuan, bukan angka dari browser.

function requireAdmin(req, res, next) { // [CHEATSHEET] Middleware: endpoint admin hanya dapat dipanggil dengan kunci owner.
  if (!ADMIN_KEY) return res.status(503).json({ message: 'Admin belum dikonfigurasi. Salin backend/.env.example menjadi backend/.env dan isi BANAMOLY_ADMIN_KEY.' });
  if (!req.get('x-admin-key') || req.get('x-admin-key') !== ADMIN_KEY) return res.status(401).json({ message: 'Kunci admin salah atau belum diisi.' });
  next();
}

function validMenuPayload(body, partial = false) { // [CHEATSHEET] Memvalidasi input tambah/edit menu agar data tabel tetap rapi.
  if (!partial && (!body.name || !Number.isFinite(Number(body.price)))) return 'Nama menu dan harga wajib diisi.';
  if (body.name !== undefined && !String(body.name).trim()) return 'Nama menu tidak boleh kosong.';
  if (body.price !== undefined && (!Number.isFinite(Number(body.price)) || Number(body.price) < 0)) return 'Harga harus berupa angka nol atau lebih.';
  if (body.category !== undefined && !['signature', 'seasonal'].includes(body.category)) return 'Kategori menu tidak valid.';
  return null;
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Banamoly API', timestamp: new Date().toISOString() })); // [CHEATSHEET] Memeriksa apakah backend aktif.
app.get('/api/settings', (_req, res) => res.json({ delivery: DELIVERY_SETTINGS })); // [CHEATSHEET] Mengirim jam dan tarif pengantaran ke frontend.
app.get('/api/menu', (_req, res) => res.json({ menu: listMenuItems() })); // [CHEATSHEET] READ publik: mengambil menu aktif untuk pelanggan.

app.get('/api/admin/menu', requireAdmin, (_req, res) => res.json({ menu: listMenuItems({ includeInactive: true }) })); // [CHEATSHEET] READ admin: menampilkan menu aktif dan nonaktif.
app.post('/api/admin/menu', requireAdmin, (req, res) => { // [CHEATSHEET] CREATE admin: menambahkan produk baru.
  const validationError = validMenuPayload(req.body || {});
  if (validationError) return res.status(400).json({ message: validationError });
  try { return res.status(201).json({ message: 'Menu berhasil ditambahkan.', menu: createMenuItem(req.body) }); }
  catch (error) { return res.status(400).json({ message: error.message.includes('UNIQUE') ? 'Nama atau kode menu sudah digunakan.' : 'Menu gagal ditambahkan.' }); }
});
app.patch('/api/admin/menu/:id', requireAdmin, (req, res) => { // [CHEATSHEET] UPDATE admin: mengedit informasi produk.
  const validationError = validMenuPayload(req.body || {}, true);
  if (validationError) return res.status(400).json({ message: validationError });
  try {
    const menu = updateMenuItem(req.params.id, req.body || {});
    if (!menu) return res.status(404).json({ message: 'Menu tidak ditemukan.' });
    return res.json({ message: 'Menu berhasil diperbarui.', menu });
  } catch (error) { return res.status(400).json({ message: 'Menu gagal diperbarui. Periksa data yang dimasukkan.' }); }
});
app.delete('/api/admin/menu/:id', requireAdmin, (req, res) => { // [CHEATSHEET] DELETE admin: menghapus menu secara permanen dari katalog; riwayat transaksi tetap aman.
  if (!deleteMenuItem(req.params.id)) return res.status(404).json({ message: 'Menu tidak ditemukan.' });
  return res.json({ message: 'Menu berhasil dihapus dari katalog.' });
});
app.get('/api/admin/orders', requireAdmin, (_req, res) => res.json({ orders: listOrders() })); // [CHEATSHEET] READ admin: mengambil tabel transaksi untuk owner.

app.post('/api/orders', (req, res) => { // [CHEATSHEET] CREATE order: checkout menyimpan transaksi ke SQLite, bukan membuka WhatsApp.
  try {
    const { items } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Keranjang masih kosong.' });
    const verifiedItems = [];
    for (const item of items) {
      if (!item.name || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 20) {
        return res.status(400).json({ message: 'Salah satu item keranjang tidak valid.' });
      }
      if (item.type === 'DIY') {
        const glazePrice = DIY_PRICE.glazes[item.glazeKey];
        const toppingKeys = Array.isArray(item.toppingKeys) ? item.toppingKeys : [];
        if (glazePrice === undefined || toppingKeys.some((key) => DIY_PRICE.toppings[key] === undefined)) return res.status(400).json({ message: 'Pilihan glaze atau topping tidak valid.' });
        const unitPrice = DIY_PRICE.base + glazePrice + toppingKeys.reduce((sum, key) => sum + DIY_PRICE.toppings[key], 0);
        verifiedItems.push({ ...item, name: 'DIY Banana Pudding', unitPrice });
      } else {
        const menu = item.menuItemId ? getMenuItem(item.menuItemId) : null;
        if (!menu || !menu.active) return res.status(400).json({ message: `Menu ${item.name} sudah tidak tersedia. Muat ulang halaman menu.` });
        verifiedItems.push({ ...item, name: menu.name, details: menu.description, unitPrice: menu.price });
      }
    }
    const order = createOrder({ items: verifiedItems });
    return res.status(201).json({ message: 'Pesanan berhasil masuk ke database.', order });
  } catch (error) {
    console.error('Gagal membuat pesanan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat menyimpan pesanan.' });
  }
});

app.get('/api/orders/:id', (req, res) => { // [CHEATSHEET] READ order: pelanggan dapat melihat pesanan berdasarkan ID.
  const order = getOrder(req.params.id);
  if (!order) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
  return res.json({ order });
});

app.patch('/api/orders/:id', (req, res) => { // [CHEATSHEET] UPDATE order: menyimpan alamat, jadwal, kurir, dan metode pembayaran.
  try {
    const { customer, address, deliveryMethod, deliverySlot, paymentMethod } = req.body ?? {};
    if (!customer?.name || !/^\d{10,15}$/.test(String(customer.phone || ''))) return res.status(400).json({ message: 'Nama dan nomor telepon 10–15 digit wajib diisi.' });
    if (!address?.formattedAddress || !address?.detail) return res.status(400).json({ message: 'Alamat lengkap dan detail patokan wajib diisi.' });
    if (!['owner', 'gojek'].includes(deliveryMethod)) return res.status(400).json({ message: 'Pilih metode pengantaran.' });
    if (deliveryMethod === 'owner' && !DELIVERY_SETTINGS.ownerSlots.includes(deliverySlot)) return res.status(400).json({ message: 'Pilih salah satu jadwal pengantaran owner yang tersedia.' });
    const current = getOrder(req.params.id);
    if (!current) return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    const deliveryFee = deliveryMethod === 'owner' ? DELIVERY_SETTINGS.ownerFee : 0;
    const updated = updateOrder(req.params.id, {
      customer: { name: String(customer.name).trim(), phone: String(customer.phone) },
      address,
      deliveryMethod,
      deliverySlot: deliveryMethod === 'owner' ? deliverySlot : null,
      paymentMethod: paymentMethod || 'QRIS',
      deliveryFee,
      status: 'Menunggu pembayaran'
    });
    return res.json({ message: 'Pesanan dan detail pengantaran berhasil disimpan ke database.', order: updated });
  } catch (error) {
    console.error('Gagal memperbarui pesanan:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat memperbarui pesanan.' });
  }
});

app.use(express.static(frontendDist)); // [CHEATSHEET] Menyajikan website hasil build ketika dipasang di server produksi.
app.get('*', (req, res, next) => { // [CHEATSHEET] Mengarahkan URL frontend ke index.html agar SPA tetap berjalan.
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), (error) => { if (error) next(); });
});

app.listen(PORT, () => console.log(`Banamoly API berjalan di http://localhost:${PORT}`)); // [CHEATSHEET] Menyalakan server API.
