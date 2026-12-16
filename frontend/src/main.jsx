// [CHEATSHEET] Entry point React: memuat komponen utama dan CSS global.
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './app.jsx';
import './index.css';

// [CHEATSHEET] Mendaftarkan service worker agar aplikasi dapat di-cache dan dibuka offline.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('Service Worker gagal didaftarkan:', error);
    });
  });
}

// [CHEATSHEET] Menampilkan aplikasi React ke elemen root pada index.html.
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
