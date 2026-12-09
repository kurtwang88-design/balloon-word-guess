// Offline support: keep every file of the game on the device after the first visit.
// Bump VERSION whenever any file changes so phones pick up the new copy.
const VERSION = 'balloons-main-3';
const FILES = ['./', './index.html', './manifest.webmanifest', './fonts/fredoka-latin.woff2', './park-day.jpg', './park-night.jpg',
  './bear-happy.svg', './bear-worried.svg', './bear-sad.svg', './bear-cheer.svg', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && !k.startsWith('balloons-v2')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Saved copy first (instant, works offline or on slow networks); refresh it in the background when online.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => c.match('./index.html'));
  }));
});
