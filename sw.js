// World of Workout — Offline-First PWA Service Worker
// Network-first for app code (fresh updates), cache fallback for offline gym use; runtime-caches icons & fonts.

const CACHE_NAME = 'world-of-workout-v5';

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
  './js/ui/progressView.js',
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

  // Network-first for app files so updates land on the next launch; cache is the offline fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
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
