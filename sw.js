// World of Workout — Offline-First PWA Service Worker
// Precaches all core app assets + runtime-caches Classic WoW icons for offline gym use!

const CACHE_NAME = 'world-of-workout-v4';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './css/styles.css',
  './js/main.js',
  './js/data/classes.js',
  './js/data/exercises.js',
  './js/data/items.js',
  './js/data/professions.js',
  './js/data/dungeons.js',
  './js/data/talents.js',
  './js/data/petsAndAchievements.js',
  './js/engine/wave.js',
  './js/engine/quests.js',
  './js/engine/progression.js',
  './js/engine/gameState.js',
  './js/ui/icons.js',
  './js/ui/onboarding.js',
  './js/ui/dashboard.js',
  './js/ui/questsView.js',
  './js/ui/raidsView.js',
  './js/ui/waveView.js',
  './js/ui/professionsView.js',
  './js/ui/characterView.js',
  './js/ui/talentsView.js',
  './js/ui/collectionsView.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Cache-first for app files; network-first fallback to cache for external icons/fonts
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

  // Runtime cache external WoW icons & Google Fonts so they persist offline once loaded!
  if (url.hostname.includes('zamimg.com') || url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
            }
            return res;
          })
          .catch(() => cached || new Response('', { status: 504 }));
      })
    );
  }
});
