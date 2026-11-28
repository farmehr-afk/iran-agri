/* Service Worker — آفلاین‌سازی داشبورد
   استراتژی: HTML = network-first (همیشه تازه) · بقیه asset ها = cache-first (آفلاین)
   ⚠️ با هر تغییر نسخه asset ها، CACHE را bump کنید */
const CACHE = 'iran-agri-v129';
const CORE = [
  './', './index.html', './assets/css/style.css?v=129',
  './assets/js/data.js?v=129', './assets/js/main.js?v=129', './assets/js/crop-details.js?v=129',
  './vendor/chart.umd.js?v=447', './icon-192.png', './icon-512.png', './og-image.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isDoc = url.pathname === '/' || url.pathname.endsWith('.html');
  if (isDoc) {
    /* HTML: همیشه از شبکه — آفلاین از کش */
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
  } else {
    /* asset ها: cache-first */
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }))
    );
  }
});
