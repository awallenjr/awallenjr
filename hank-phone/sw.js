const C = 'hank-v3';
const FILES = ['./', 'index.html', 'hank.svg', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'a/index.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(async c => {
    await c.addAll(FILES);
    try { const keys = await (await fetch('a/index.json')).json(); await c.addAll(keys.map(k => 'a/' + k + '.mp3')); } catch (err) {}
  }));
  self.skipWaiting();
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.pathname.endsWith('.mp3')) { // clips never change: cache first
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const cp = n.clone(); caches.open(C).then(c => c.put(e.request, cp)); return n; })));
    return;
  }
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
