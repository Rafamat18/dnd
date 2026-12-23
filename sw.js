// Service worker: l'app si apre anche offline, ma prima chiede sempre la versione nuova (come Backlog).
const CACHE = 'scheda-v2';
const FILES = ['./', 'index.html', 'enc.js', 'manifest.json', 'apple-touch-icon.png', 'favicon.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  // cancella solo le vecchie cache di questa app: sullo stesso indirizzo c'è anche Backlog
  .then(keys => Promise.all(keys.filter(k => k.startsWith('scheda-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('version.json')) return;
  // no-cache: GitHub Pages altrimenti tiene la copia vecchia per 10 minuti
  e.respondWith(fetch(url.href, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
    return res;
  }).catch(() => caches.match(url.pathname).then(r => r || caches.match('index.html'))));
});
