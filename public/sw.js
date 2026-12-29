// Bump both, and every ?v= in index.html, whenever an asset changes.
const APP_VERSION = '30';
const CACHE_NAME = 'echo-v30';
const SHELL = [
  '/',
  `/style.css?v=${APP_VERSION}`,
  `/i18n.js?v=${APP_VERSION}`,
  `/app.js?v=${APP_VERSION}`,
  `/manifest.json?v=${APP_VERSION}`,
  '/img/earth-1200.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

// Network first, cache when offline. Neither the API nor the administration is ever stored.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(request)) || Response.error())
  );
});
