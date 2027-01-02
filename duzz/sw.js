const NAME = 'duzz-27e4180737d5';
const CORE = ["./","app.css","app.js","manifest.webmanifest","bagsh.jpg","icon-180.png","icon-192.png","icon-512.png","icon-mask.png","icon.svg","qrcode.js","fonts/rubik-cyrillic-ext-wght-normal.woff2","fonts/rubik-cyrillic-wght-normal.woff2","fonts/rubik-latin-wght-normal.woff2"];
self.addEventListener('install', ev => ev.waitUntil(caches.open(NAME).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', ev => ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('duzz-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  ev.respondWith(caches.open(NAME).then(async c => {
    const hit = await c.match(ev.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(ev.request); if (r.ok && !r.redirected) ev.waitUntil(c.put(ev.request, r.clone())); return r;
  }));
});
