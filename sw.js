// World of Workout — Offline-First PWA Service Worker
// Network-first for app code (fresh updates), cache fallback for offline gym use; runtime-caches icons & fonts.

const CACHE_NAME = 'world-of-workout-v7';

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
  './js/ui/workoutView.js',
  './js/ui/journalView.js',
  './js/ui/charts.js',
  './js/engine/session.js',
  './js/engine/stats.js',
  './js/engine/mediaStore.js',
  './js/engine/notify.js',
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

// === DAILY REMINDER PUSH (sent by the GitHub Action) ===
function readStatus() {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open('wow-media', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
      };
      req.onsuccess = () => {
        try {
          const g = req.result.transaction('meta', 'readonly').objectStore('meta').get('status');
          g.onsuccess = () => resolve(g.result || null);
          g.onerror = () => resolve(null);
        } catch { resolve(null); }
      };
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function composeReminder(st) {
  if (!st) return { title: 'World of Workout', body: 'Time to train! Every set strikes the boss and fills your bags.' };
  const now = Date.now();
  const trainedToday = st.lastWorkoutDateKey === todayKey();
  const lines = [];
  let title;
  if (trainedToday) {
    title = `🔥 ${st.streakDays}-workout streak is safe`;
    lines.push(`Nice work today. ${st.weekDone}/${st.weekGoal} workouts this week.`);
  } else {
    const hoursSince = st.lastWorkoutAt ? (now - st.lastWorkoutAt) / 3600000 : 999;
    const hoursLeft = Math.round(72 - hoursSince);
    title = hoursLeft > 0 && hoursLeft <= 24 ? `⚠ Streak ends in ~${hoursLeft}h` : '⚔ Time to train!';
    lines.push(`${st.weekDone}/${st.weekGoal} workouts this week${st.streakDays ? ` · 🔥 ${st.streakDays} streak` : ''}.`);
  }
  if (st.idleStop && st.idleStop.at <= now) lines.push(`${st.idleStop.label} has stopped (${st.idleStop.why}).`);
  else if (st.lastStop && st.lastStop.at > (st.updatedAt || 0) - 60000) lines.push(`${st.lastStop.profName} stopped: ${st.lastStop.reason}.`);
  return { title, body: lines.join(' ') };
}

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { /* plain push */ }
  event.waitUntil((async () => {
    const st = await readStatus();
    const msg = data.title ? { title: data.title, body: data.body || '' } : composeReminder(st);
    await self.registration.showNotification(msg.title, { body: msg.body, tag: 'daily-reminder', icon: './icon.svg', badge: './icon.svg' });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./index.html');
  })());
});
