// ReelSafe – Service Worker
// - App startet auch ohne Netz
// - Nimmt geteilte Links und Dateien (z. B. die Instagram-Export-ZIP) aus dem Android-„Teilen“-Menü entgegen
// Bei Änderungen an der App die Versionsnummer erhöhen, damit Geräte die neue Version laden.
const CACHE = 'reelsafe-v13';
const SHARE_CACHE = 'reelsafe-share';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== SHARE_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Geteilte Inhalte: Datei zwischenspeichern bzw. Link weiterreichen, dann die App öffnen
async function handleShare(request) {
  const base = new URL('./', self.registration.scope).href;
  try {
    const form = await request.formData();
    const file = form.get('file');
    if (file && typeof file !== 'string' && file.size > 0) {
      const cache = await caches.open(SHARE_CACHE);
      await cache.put('./shared-file', new Response(file, {
        headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-File-Name': encodeURIComponent(file.name || 'export.zip') }
      }));
      return Response.redirect(base + '?sharedfile=1', 303);
    }
    const params = new URLSearchParams();
    ['title', 'text', 'url'].forEach(k => { const v = form.get(k); if (v) params.set(k, v); });
    return Response.redirect(base + '?' + params.toString(), 303);
  } catch (_) {
    return Response.redirect(base, 303);
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method === 'POST' && url.origin === self.location.origin && url.pathname.endsWith('/share-target')) {
    event.respondWith(handleShare(req));
    return;
  }
  if (req.method !== 'GET') return;

  // App-Seite (auch mit ?text=... vom Teilen): erst Netz (für Updates), sonst aus dem Cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Eigene Dateien: aus dem Cache, sonst Netz
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
  }
  // Alles andere (Instagram, optional Google Sheet) geht direkt ins Netz
});
