/* Service worker SIAP — cangkang aplikasi tersedia offline; panggilan API ke Google Apps Script TIDAK pernah di-cache. */
const VERSI = 'siap-v1.3.1';
const ASET = ['./', 'index.html', 'logo.svg', 'manifest.json', 'css/style.css', 'js/config.js', 'js/api.js', 'js/xlsx-lite.js', 'js/ui.js', 'js/barcode.js', 'js/app.js', 'js/vendor/qrcode.js', 'js/vendor/jsqr.js',
  'js/pages/kartu.js', 'js/pages/dashboard.js', 'js/pages/absensi.js', 'js/pages/scan.js', 'js/pages/rekap.js', 'js/pages/notifikasi.js', 'js/pages/crm.js', 'js/pages/data.js', 'js/pages/pengaturan.js', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;           // API GAS & font Google: langsung ke jaringan
  e.respondWith(caches.match(r).then(hit => {
    const jar = fetch(r).then(res => { if (res.ok) { const salin = res.clone(); caches.open(VERSI).then(c => c.put(r, salin)); } return res; }).catch(() => hit || caches.match('index.html'));
    return hit || jar;                                                       // stale-while-revalidate
  }));
});
