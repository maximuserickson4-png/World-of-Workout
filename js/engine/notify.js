// Notifications:
// 1) In-app / backgrounded alerts (profession out of materials, item capped, rest done) via the service worker.
// 2) Daily workout reminders when the app is CLOSED: a GitHub Action sends a Web Push once a day;
//    the service worker reads the status record below (IndexedDB) and writes a personal message.

import { PROFESSIONS } from '../data/professions.js';
import { getProfessionModifiers } from './gameState.js';
import { weeklyGoalStatus } from './stats.js';
import { writeStatus } from './mediaStore.js';
import { getTodayKey } from './quests.js';

// Public half of the VAPID key pair (safe to publish). The private half lives only in a GitHub secret.
export const VAPID_PUBLIC_KEY = 'BJ5xSHcLSM90VoVn1W7ehj_ZnzmHqCsak7v5vI4iWDaiW9wF1QSiLTuT5LwPXDv92NmebmdVQo3rxsMMXHo1Rw8';

export function notificationsSupported() {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

export function notificationPermission() {
  return notificationsSupported() ? Notification.permission : 'unsupported';
}

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.requestPermission();
}

// Show a system notification when the app isn't in front; returns false if not possible (use a toast).
export async function systemNotify(title, body, tag = 'wow') {
  if (notificationPermission() !== 'granted' || document.visibilityState === 'visible') return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, { body, tag, icon: './icon.svg', badge: './icon.svg' });
    return true;
  } catch { return false; }
}

function urlB64ToUint8Array(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((ch) => ch.charCodeAt(0)));
}

// Subscribe this device for reminder pushes. Returns the subscription JSON to paste into GitHub.
export async function subscribeForReminders() {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') throw new Error('Notifications were not allowed.');
  const reg = await navigator.serviceWorker.ready;
  if (!reg.pushManager) throw new Error('Push is not available. On iPhone, open the app from the Home Screen icon (iOS 16.4+).');
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC_KEY) });
  }
  return JSON.stringify(sub.toJSON());
}

export async function currentSubscriptionJson() {
  try {
    if (!('serviceWorker' in navigator)) return null;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager?.getSubscription();
    return sub ? JSON.stringify(sub.toJSON()) : null;
  } catch { return null; }
}

// When will the running profession run out of materials or hit the 9,999 cap? (estimate)
export function predictIdleStop(state, now = Date.now()) {
  if (state.idle.mode !== 'profession' || !state.idle.activeActionId) return null;
  const prof = PROFESSIONS[state.idle.activeProfession];
  const act = prof?.actions.find((a) => a.id === state.idle.activeActionId);
  if (!act) return null;
  const mods = getProfessionModifiers(state, prof.id, now);
  const eff = Math.max(800, act.timeMs / mods.speedMult);
  let runs = Infinity;
  let why = '';
  for (const [id, q] of Object.entries(act.inputs || {})) {
    const n = Math.floor((state.inventory[id] || 0) / q);
    if (n < runs) { runs = n; why = 'materials run out'; }
  }
  for (const [id, q] of Object.entries(act.output || {})) {
    const n = Math.floor((9999 - (state.inventory[id] || 0)) / q);
    if (n < runs) { runs = n; why = 'an item hits 9,999'; }
  }
  if (!Number.isFinite(runs)) return null;
  return { at: now + runs * eff, label: `${prof.name}: ${act.name}`, why };
}

export function mirrorStatusForReminders(state) {
  const wk = weeklyGoalStatus(state);
  const stop = predictIdleStop(state);
  writeStatus({
    updatedAt: Date.now(),
    name: state.character.name,
    lastWorkoutDateKey: state.character.lastWorkoutDateKey,
    todayKey: getTodayKey(),
    streakDays: state.character.streakDays || 0,
    lastWorkoutAt: state.character.lastWorkoutAt || 0,
    weekDone: wk.thisWeek,
    weekGoal: wk.goal,
    idleStop: stop,
    lastStop: state.idle.lastStop || null,
  });
}
