const CACHE = 'baloot-v1.4';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Serve the cached copy immediately, refresh it from the network in the background
function fromCacheThenUpdate(req, key) {
  return caches.match(key || req, { ignoreSearch: true }).then(cached => {
    const net = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(key || req, copy));
      }
      return res;
    }).catch(() => cached);
    return cached || net;
  });
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fromCacheThenUpdate(e.request, './index.html'));
  } else {
    e.respondWith(fromCacheThenUpdate(e.request)); // includes Google Fonts
  }
});
