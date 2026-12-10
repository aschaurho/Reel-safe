// ReelSafe – Service Worker
// - App startet auch ohne Netz (Netz zuerst, max. 4 s, nur echte App-Seiten werden gecacht)
// - Nimmt geteilte Links und Dateien aus dem Android-„Teilen“-Menü entgegen
// Bei Änderungen an der App die Versionsnummer erhöhen.
const CACHE = 'reelsafe-v14';
const SHARE_CACHE = 'reelsafe-share';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
const APP_PAGE = new URL('./index.html', self.location).href;
const SCOPE_ROOT = new URL('./', self.location).pathname;

self.addEventListener('install', event => {
  // cache:'reload' → nicht die evtl. 10 Min. alte Kopie aus dem HTTP-Cache übernehmen
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // Nur eigene alte Caches löschen – *.github.io teilt Cache Storage mit allen anderen Projekten des Accounts
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith('reelsafe-v') || k.startsWith('reel-vault-v')) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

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

// Netz zuerst (für Updates), aber höchstens 4 s warten; nur echte App-Seiten mit Status 200 cachen
async function appShell(event) {
  const req = event.request;
  const path = new URL(req.url).pathname;
  const isApp = path === SCOPE_ROOT || path === SCOPE_ROOT + 'index.html';
  const net = fetch(req).then(res => {
    if (res.ok && isApp) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then(c => c.put(APP_PAGE, copy))); }
    return res;
  });
  event.waitUntil(net.catch(() => {}));
  const timeout = new Promise(r => setTimeout(r, 4000, null));
  try {
    const res = await Promise.race([net, timeout]);
    if (res && (res.ok || !isApp)) return res;
  } catch (_) {}
  return (await caches.match(APP_PAGE)) || net;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === self.location.origin && url.pathname.endsWith('/share-target')) {
    event.respondWith(handleShare(req));
    return;
  }
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') { event.respondWith(appShell(event)); return; }
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
  }
});
