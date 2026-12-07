// App Coal G: tiene una copia della pagina dell'app per aprirla anche senza rete.
// Le chiamate al database non passano da qui.
const CACHE = "coalg-app-1";
const FILE = ["/app.html", "/privacy.html", "/logo.png", "/icone/icona-192.png", "/icone/icona-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // prima la rete (pagine sempre aggiornate), se manca la rete la copia salvata
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && FILE.includes(url.pathname)) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copia)); }
    return r;
  }).catch(() => caches.match(url.pathname).then(r => r || caches.match("/app.html"))));
});
