/* Network first, so players get the latest version when online;
   the saved copy is used when offline. Add new game files to FILES. */
const CACHE = 'starlight-v1';
const FILES = [
  '/', '/css/style.css', '/js/game.js', '/js/pwa.js', '/vendor/three.r128.min.js',
  '/fonts/baloo-2-latin-600-normal.woff2', '/fonts/baloo-2-latin-800-normal.woff2',
  '/fonts/nunito-latin-600-normal.woff2', '/fonts/nunito-latin-800-normal.woff2',
  '/manifest.webmanifest', '/icons/icon.svg', '/icons/favicon-32.png',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('starlight-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!FILES.includes(key)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(key, { cache: 'no-cache' });
      if (res.ok && !res.redirected) { await cache.put(key, res.clone()); return res; }
      return (await cache.match(key)) || res;
    } catch (err) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
