const CACHE_NAME = 'projeto-zero-shell-v17';
const APP_SHELL = ['/', '/checkout.html', '/manifest.webmanifest', '/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png', '/coloring-pages/dino-friends.svg', '/coloring-pages/kitty-and-yarn.svg', '/coloring-pages/butterfly-garden.svg', '/coloring-pages/sea-friends.svg', '/coloring-pages/unicorn-clouds.svg', '/coloring-pages/princess-castle.svg', '/coloring-pages/friendly-dragon.svg', '/coloring-pages/cute-car.svg', '/coloring-pages/rocket-journey.svg', '/coloring-pages/solar-system.svg', '/coloring-pages/flower-garden.svg', '/coloring-pages/balloon-day.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('/', copy));
          return response;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
