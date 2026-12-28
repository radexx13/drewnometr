// Praca bez internetu: najpierw sieć (świeża wersja), a gdy jej nie ma – kopia z telefonu.
const K = 'drewnometr-2', P = ['./', 'index.html', 'manifest.webmanifest', 'ikona-192.png', 'ikona-512.png', 'ikona-maska.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(K).then(c => c.addAll(P.map(p => new Request(p, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('drewnometr-') && x !== K).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope) || e.request.url.endsWith('.apk')) return;
  const siec = fetch(e.request.url, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(K)).put(e.request.url.split('?')[0], r.clone()); return r; });
  e.waitUntil(siec.catch(() => {}));                           // nowa wersja dociąga się także po limicie czasu
  const limit = new Promise((_, n) => setTimeout(n, 3000));    // słaby zasięg w lesie
  e.respondWith(Promise.race([siec, limit]).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || siec)));
});
