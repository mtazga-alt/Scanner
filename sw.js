// Offline service worker — caches the whole app on first visit.
const CACHE = 'scanner-c742dc5cab';
const FILES = ["./", "app.css", "app.js", "apple-touch-icon.png", "aref-ruqaa-arabic-400-normal.woff2", "aref-ruqaa-arabic-700-normal.woff2", "aref-ruqaa-latin-400-normal.woff2", "aref-ruqaa-latin-700-normal.woff2", "aref-ruqaa-latin-ext-400-normal.woff2", "aref-ruqaa-latin-ext-700-normal.woff2", "favicon-32.png", "icon-192.png", "icon-512.png", "index.html", "manifest.json", "maskable-192.png", "maskable-512.png", "pdf.min.mjs", "pdf.worker.min.mjs", "rubik-arabic-300-normal.woff2", "rubik-arabic-400-normal.woff2", "rubik-arabic-500-normal.woff2", "rubik-arabic-600-normal.woff2", "rubik-arabic-700-normal.woff2", "rubik-arabic-800-normal.woff2", "rubik-latin-300-normal.woff2", "rubik-latin-400-normal.woff2", "rubik-latin-500-normal.woff2", "rubik-latin-600-normal.woff2", "rubik-latin-700-normal.woff2", "rubik-latin-800-normal.woff2", "rubik-latin-ext-300-normal.woff2", "rubik-latin-ext-400-normal.woff2", "rubik-latin-ext-500-normal.woff2", "rubik-latin-ext-600-normal.woff2", "rubik-latin-ext-700-normal.woff2", "rubik-latin-ext-800-normal.woff2", "splash-icon.webp"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// The app asks which version this worker belongs to; answer so it never shows a stale-update banner.
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'WK_PUBLISH') return;
  const port = e.ports && e.ports[0];
  if (port) port.postMessage({ type: 'WK_PUBLISH', publish: e.data.publish || null });
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./', { ignoreSearch: true }).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
