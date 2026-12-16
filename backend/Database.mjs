// [CHEATSHEET] Modul database SQLite: membuat tabel, menyimpan menu, keranjang pesanan, dan riwayat transaksi.
import { DatabaseSync } from 'node:sqlite'; // [CHEATSHEET] API SQLite bawaan Node.js 22+, jadi tidak perlu library database tambahan.
import { mkdirSync } from 'node:fs'; // [CHEATSHEET] Membuat folder data jika belum tersedia.
import { randomUUID } from 'node:crypto'; // [CHEATSHEET] Membuat ID unik untuk menu dan pesanan.
import path from 'node:path'; // [CHEATSHEET] Menggabungkan path file lintas sistem operasi.
import { fileURLToPath } from 'node:url'; // [CHEATSHEET] Mendapatkan lokasi folder modul ini.

const HERE = path.dirname(fileURLToPath(import.meta.url)); // [CHEATSHEET] Folder backend.
const DATA_DIR = path.join(HERE, 'data'); // [CHEATSHEET] Folder penyimpanan database.
const DB_FILE = path.join(DATA_DIR, 'banamoly.sqlite'); // [CHEATSHEET] File SQLite utama.
mkdirSync(DATA_DIR, { recursive: true }); // [CHEATSHEET] Pastikan folder data dibuat otomatis.

const db = new DatabaseSync(DB_FILE); // [CHEATSHEET] Membuka atau membuat file database SQLite.
db.exec('PRAGMA foreign_keys = ON;'); // [CHEATSHEET] Mengaktifkan relasi antar tabel.
db.exec('PRAGMA journal_mode = WAL;'); // [CHEATSHEET] Membantu kestabilan baca/tulis database.

// [CHEATSHEET] Tabel menu menyimpan produk yang bisa dilihat dan dikelola owner.
db.exec(`
  CREATE TABLE IF NOT EXISTS menu_items (
    id TEXT PRIMARY KEY,
    item_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'signature',
    description TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL CHECK(price >= 0),
    image TEXT NOT NULL DEFAULT '',
    emoji TEXT NOT NULL DEFAULT '🍌',
    active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  -- [CHEATSHEET] Tabel orders menyimpan satu baris untuk setiap checkout pelanggan.
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    customer_name TEXT,
    customer_phone TEXT,
    address_label TEXT,
    address_formatted TEXT,
    address_detail TEXT,
    latitude REAL,
    longitude REAL,
    maps_url TEXT,
    delivery_method TEXT,
    delivery_slot TEXT,
    payment_method TEXT,
    subtotal INTEGER NOT NULL DEFAULT 0,
    delivery_fee INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  -- [CHEATSHEET] Tabel order_items menyimpan rincian produk di dalam setiap pesanan.
  CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    menu_item_id TEXT,
    item_type TEXT NOT NULL,
    name TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
    line_total INTEGER NOT NULL CHECK(line_total >= 0),
    FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY(menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
`);

const DEFAULT_MENU = [ // [CHEATSHEET] Data menu awal yang dimasukkan hanya saat tabel masih kosong.
  { key: 'lotus', name: 'Lotus Signature', description: 'Banana pudding creamy dengan crumble Lotus yang crunchy.', price: 28000, image: '/images/signature-lotus.webp', emoji: '🍯', sortOrder: 1 },
  { key: 'oreo', name: 'Oreo Signature', description: 'Pudding lembut, pisang, dan remahan Oreo.', price: 26000, image: '/images/signature-oreo.webp', emoji: '🍪', sortOrder: 2 },
  { key: 'chocolate', name: 'Chocolate Signature', description: 'Chocolate pudding dengan sentuhan cokelat yang rich.', price: 27000, image: '/images/signature-chocolate.webp', emoji: '🍫', sortOrder: 3 }
];

const count = db.prepare('SELECT COUNT(*) AS total FROM menu_items').get().total; // [CHEATSHEET] Cek apakah menu awal sudah pernah dibuat.
if (count === 0) { // [CHEATSHEET] Seed tidak diulang agar perubahan owner tidak tertimpa.
  const insertMenu = db.prepare(`
    INSERT INTO menu_items (id, item_key, name, category, description, price, image, emoji, active, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, 'signature', ?, ?, ?, ?, 1, ?, ?, ?)
  `);
  const now = new Date().toISOString();
  for (const item of DEFAULT_MENU) insertMenu.run(randomUUID(), item.key, item.name, item.description, item.price, item.image, item.emoji, item.sortOrder, now, now);
}

const menuRowToObject = (row) => row ? ({ ...row, active: Boolean(row.active) }) : null; // [CHEATSHEET] Ubah nilai SQLite 0/1 menjadi boolean JavaScript.

export function listMenuItems({ includeInactive = false } = {}) { // [CHEATSHEET] READ: mengambil seluruh menu aktif atau termasuk menu nonaktif untuk admin.
  const query = includeInactive
    ? 'SELECT * FROM menu_items ORDER BY sort_order, name'
    : 'SELECT * FROM menu_items WHERE active = 1 ORDER BY sort_order, name';
  return db.prepare(query).all().map(menuRowToObject);
}

export function getMenuItem(id) { // [CHEATSHEET] READ: mengambil satu menu berdasarkan ID.
  return menuRowToObject(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id));
}

export function createMenuItem(data) { // [CHEATSHEET] CREATE: menambahkan produk baru ke tabel menu_items.
  const now = new Date().toISOString();
  const id = randomUUID();
  const key = String(data.key || data.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  db.prepare(`
    INSERT INTO menu_items (id, item_key, name, category, description, price, image, emoji, active, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, key, data.name, data.category || 'signature', data.description || '', Number(data.price), data.image || '', data.emoji || '🍌', 1, Number(data.sortOrder || 0), now, now);
  return getMenuItem(id);
}

export function updateMenuItem(id, data) { // [CHEATSHEET] UPDATE: mengubah nama, deskripsi, harga, foto, dan urutan; menu yang diedit otomatis aktif.
  const current = getMenuItem(id);
  if (!current) return null;
  const next = {
    name: data.name ?? current.name,
    category: data.category ?? current.category,
    description: data.description ?? current.description,
    price: data.price === undefined ? current.price : Number(data.price),
    image: data.image ?? current.image,
    emoji: data.emoji ?? current.emoji,
    active: true, // Menu baru atau yang diedit selalu aktif; penghapusan dilakukan melalui DELETE.
    sortOrder: data.sortOrder === undefined ? current.sort_order : Number(data.sortOrder)
  };
  db.prepare(`UPDATE menu_items SET name = ?, category = ?, description = ?, price = ?, image = ?, emoji = ?, active = ?, sort_order = ?, updated_at = ? WHERE id = ?`)
    .run(next.name, next.category, next.description, next.price, next.image, next.emoji, next.active ? 1 : 0, next.sortOrder, new Date().toISOString(), id);
  return getMenuItem(id);
}

export function deleteMenuItem(id) { // [CHEATSHEET] DELETE: menghapus produk dari menu_items; detail transaksi lama tetap ada karena relasi memakai ON DELETE SET NULL.
  const result = db.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
  return result.changes > 0;
}

function readOrderItems(orderId) { // [CHEATSHEET] Membaca baris detail order_items untuk satu pesanan.
  return db.prepare(`SELECT id, menu_item_id AS menuItemId, item_type AS type, name, details, quantity, unit_price AS unitPrice, line_total AS lineTotal FROM order_items WHERE order_id = ?`).all(orderId);
}

function rowToOrder(row) { // [CHEATSHEET] Membentuk objek order lengkap dari tabel orders dan order_items.
  if (!row) return null;
  return {
    id: row.id,
    status: row.status,
    customer: row.customer_name ? { name: row.customer_name, phone: row.customer_phone } : null,
    address: row.address_formatted ? { label: row.address_label, formattedAddress: row.address_formatted, detail: row.address_detail, lat: row.latitude, lng: row.longitude, mapsUrl: row.maps_url } : null,
    deliveryMethod: row.delivery_method,
    deliverySlot: row.delivery_slot,
    paymentMethod: row.payment_method,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    total: row.total,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: readOrderItems(row.id)
  };
}

export function createOrder(orderData) { // [CHEATSHEET] CREATE: menyimpan satu transaksi dan semua itemnya dalam dua tabel terkait.
  const id = `BM-${Date.now().toString().slice(-8)}-${randomUUID().slice(0, 4).toUpperCase()}`;
  const now = new Date().toISOString();
  const subtotal = orderData.items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0);
  const insertOrder = db.prepare(`INSERT INTO orders (id, status, subtotal, delivery_fee, total, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?)`);
  const insertItem = db.prepare(`INSERT INTO order_items (id, order_id, menu_item_id, item_type, name, details, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  db.exec('BEGIN');
  try {
    insertOrder.run(id, 'Menunggu detail pengiriman', subtotal, subtotal, now, now);
    for (const item of orderData.items) {
      insertItem.run(randomUUID(), id, item.menuItemId || null, item.type || 'Signature', item.name, item.details || '', Number(item.quantity), Number(item.unitPrice), Number(item.quantity) * Number(item.unitPrice));
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return getOrder(id);
}

export function getOrder(orderId) { // [CHEATSHEET] READ: mengambil transaksi berdasarkan ID pesanan.
  return rowToOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId));
}

export function updateOrder(orderId, updates) { // [CHEATSHEET] UPDATE: menyimpan identitas pelanggan, alamat, metode antar, pembayaran, dan total final.
  const current = getOrder(orderId);
  if (!current) return null;
  const customer = updates.customer || current.customer;
  const address = updates.address || current.address;
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE orders SET status = ?, customer_name = ?, customer_phone = ?, address_label = ?, address_formatted = ?, address_detail = ?, latitude = ?, longitude = ?, maps_url = ?, delivery_method = ?, delivery_slot = ?, payment_method = ?, delivery_fee = ?, total = ?, updated_at = ? WHERE id = ?
  `).run(
    updates.status || current.status,
    customer?.name || null,
    customer?.phone || null,
    address?.label || null,
    address?.formattedAddress || null,
    address?.detail || null,
    address?.lat ?? null,
    address?.lng ?? null,
    address?.mapsUrl || null,
    updates.deliveryMethod || current.deliveryMethod || null,
    updates.deliverySlot ?? current.deliverySlot ?? null,
    updates.paymentMethod || current.paymentMethod || null,
    Number(updates.deliveryFee ?? current.deliveryFee),
    current.subtotal + Number(updates.deliveryFee ?? current.deliveryFee),
    now,
    orderId
  );
  return getOrder(orderId);
}

export function listOrders() { // [CHEATSHEET] READ ADMIN: menampilkan daftar transaksi terbaru sebagai tabel dashboard owner.
  return db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(rowToOrder);
}
