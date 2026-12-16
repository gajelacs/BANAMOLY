// [CHEATSHEET] Service Worker PWA: menyimpan shell aplikasi dan aset gambar untuk akses offline.
const CACHE_NAME = 'banamoly-shell-v2'; // [CHEATSHEET] Ubah nomor versi ini saat daftar cache utama diperbarui.
const APP_SHELL = [ // [CHEATSHEET] File penting yang disimpan saat Service Worker pertama kali dipasang.
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/pwa-192x192.png',
  '/icons/pwa-512x512.png',
  '/icons/apple-touch-icon.png',
  '/images/banamoly-packaging.webp',
  '/images/banana-base.webp',
  '/images/signature-lotus.webp',
  '/images/signature-oreo.webp',
  '/images/signature-chocolate.webp',
  '/images/banamoly-pixel-banana-hug.gif'
];

self.addEventListener('install', (event) => { // [CHEATSHEET] Memasukkan shell aplikasi ke cache ketika PWA dipasang.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => { // [CHEATSHEET] Menghapus cache versi lama agar aset baru digunakan.
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => { // [CHEATSHEET] Menentukan strategi cache untuk halaman, aset, dan API.
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return; // [CHEATSHEET] API dan transaksi tidak pernah di-cache agar data selalu terbaru.

  if (request.mode === 'navigate') { // [CHEATSHEET] Network-first: halaman mencoba internet dahulu, lalu fallback offline.
    event.respondWith(fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
      return response;
    }).catch(async () => (await caches.match('/index.html')) || (await caches.match('/offline.html'))));
    return;
  }

  event.respondWith(caches.match(request).then((cached) => { // [CHEATSHEET] Cache-first untuk foto, ikon, CSS, dan JavaScript.
    if (cached) return cached;
    return fetch(request).then((response) => {
      if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
      return response;
    });
  }));
});
