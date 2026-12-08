/* Trolley service worker. Bump CACHE when the static files change. */
const CACHE = 'trolley-v10';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const manifestUrl = new URL('precache.json', self.location);
    const response = await fetch(manifestUrl, { cache: 'no-store' });
    if (!response.ok) throw new Error('precache.json missing');
    const files = await response.json();
    await Promise.all(files.map(async (file) => {
      const url = new URL(file, self.location);
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) throw new Error('missing ' + file);
      await cache.put(url, res);
    }));
    const shell = await cache.match(new URL('index.html', self.location));
    if (shell) await cache.put(new URL('./', self.location), shell.clone());
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js') || url.pathname.endsWith('/precache.json')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && (response.type === 'basic' || response.type === 'default')) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const shell = await cache.match(new URL('index.html', self.location))
          || await cache.match(new URL('./', self.location));
        if (shell) return shell;
      }
      throw error;
    }
  })());
});
