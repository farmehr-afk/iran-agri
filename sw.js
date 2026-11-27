/* Service Worker — آفلاین‌سازی داشبورد (cache-first با نسخه) */
const CACHE = 'iran-agri-v125';
const ASSETS = [
  './', './index.html', './assets/css/style.css?v=121',
  './assets/js/data.js?v=121', './assets/js/main.js?v=121', './assets/js/crop-details.js?v=121',
  './vendor/chart.umd.js?v=447', './icon-192.png', './icon-512.png', './og-image.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('./')))
  );
});
