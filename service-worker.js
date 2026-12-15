const CACHE_NAME = 'gym-tracker-shell-v1-3-1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './tile-shoulders-arms.jpg',
  './tile-upper.jpg',
  './tile-cardio.jpg',
  './tile-sauna.jpg',
  './tile-legs-v124.jpg',
  './exercise-images/geraet-01.webp',
  './exercise-images/geraet-02.webp',
  './exercise-images/geraet-04.webp',
  './exercise-images/geraet-05.webp',
  './exercise-images/geraet-06.webp',
  './exercise-images/geraet-07.webp',
  './exercise-images/geraet-08.webp',
  './exercise-images/geraet-09.webp',
  './exercise-images/geraet-11.webp',
  './exercise-images/geraet-12.webp',
  './exercise-images/geraet-13.webp',
  './exercise-images/geraet-14.webp',
  './exercise-images/geraet-15.webp',
  './exercise-images/geraet-16.webp',
  './exercise-images/geraet-17.webp',
  './exercise-images/geraet-18.webp',
  './exercise-images/geraet-19.webp',
  './exercise-images/geraet-20.webp',
  './exercise-images/geraet-21.webp',
  './exercise-images/geraet-22.webp',
  './exercise-images/geraet-23.webp',
  './exercise-images/geraet-24.webp',
  './exercise-images/geraet-25.webp',
  './exercise-images/geraet-26.webp',
  './exercise-images/geraet-27.webp',
  './exercise-images/geraet-28.webp',
  './exercise-images/geraet-29.webp',
  './exercise-images/geraet-30.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('gym-tracker-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  // Navigation: online immer die aktuelle App holen, offline auf die letzte Version zurückfallen.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Eigene Assets: Cache zuerst, Netzwerk als Fallback.
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        return response;
      }))
    );
    return;
  }

  // Externe Bilder o.ä.: online laden und nach erfolgreichem Abruf zwischenspeichern.
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      return response;
    }).catch(() => cached))
  );
});
