/* Service worker: офлайн-кэш приложения и фотографий */
importScripts('./data/catalog.js');

const VERSION = 'fit-app-v2.5.0';
const CORE = [
  './',
  './index.html',
  './download.html',
  './manifest.webmanifest',
  './css/fonts.css',
  './css/app.css',
  './css/nutrition.css',
  './css/extras.css',
  './js/boot.js',
  './js/store.js',
  './js/ui.js',
  './js/app.js',
  './js/planner.js',
  './js/editors.js',
  './js/settings.js',
  './js/onboarding.js',
  './js/analyst-kb.js',
  './js/analyst.js',
  './js/workout.js',
  './js/maxattempts.js',
  './js/nutrition.js',
  './js/auto-backup.js',
  './js/download-page.js',
  './vendor/qrcode.min.js',
  './data/catalog.js',
  './data/nutrition.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './fonts/manrope-cyrillic.woff2',
  './fonts/manrope-latin.woff2',
  './fonts/unbounded-cyrillic.woff2',
  './fonts/unbounded-latin.woff2'
];

const IMAGES = (self.EXERCISE_CATALOG || []).map(function (e) { return './' + e.image; });

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      .then(function (cache) {
        var requests = CORE.concat(IMAGES).map(function (path) {
          // cache: reload обходит HTTP-кэш, чтобы новая версия не получила старые файлы.
          return new Request(path, { cache: 'reload' });
        });
        return cache.addAll(requests);
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const target = new URL('./?tab=week', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (let i = 0; i < list.length; i++) {
        const client = list[i];
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          const copy = res.clone();
          caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (cached) {
            return cached || caches.match('./index.html');
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
