const CACHE_NAME = 'rss-pixel-dex-v4';
const CORE_ASSETS = [
  './', './index.html', './manifest.webmanifest', './src/styles.css', './src/app.js', './src/utils.js',
  './src/data/gameData.js', './src/data/trainerImages.js', './src/services/koNames.js', './src/services/pokemonDetails.js',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      const copy = response.clone();
      if (new URL(request.url).origin === location.origin) caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      return response;
    }).catch(() => cached))
  );
});
