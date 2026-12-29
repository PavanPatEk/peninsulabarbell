// Saves the site on the visitor's device. Online they get the newest page; with no internet they get the saved copy.
const CACHE = 'pb-__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (e) => e.waitUntil(
  caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('pb-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    if (url.pathname !== '/' && url.pathname !== '/index.html') return;
    e.respondWith((async () => {
      const saved = await (await caches.open(CACHE)).match('/', { ignoreVary: true });
      const fresh = fetch(e.request);
      if (!saved) return fresh;
      const slow = new Promise((done) => setTimeout(() => done(saved), 4000));
      return Promise.race([fresh.catch(() => saved), slow]);
    })());
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true, ignoreVary: true })).then((saved) => saved || fetch(e.request)));
});
