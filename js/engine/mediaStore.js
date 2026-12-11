// IndexedDB storage for progress photos (too big for localStorage) and a small status record the
// service worker reads when a reminder push arrives. The service worker opens the same DB.

const DB_NAME = 'wow-media';
const DB_VERSION = 1;
let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in self)) { reject(new Error('IndexedDB unavailable')); return; }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(store, mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const st = t.objectStore(store);
    const result = fn(st);
    t.oncomplete = () => resolve(result?.result !== undefined ? result.result : result);
    t.onerror = () => reject(t.error);
  }));
}

// Downscale to keep each photo ~150–400 KB
export async function resizeImage(file, maxDim = 1280, quality = 0.82) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', quality));
}

export async function addPhoto(file, { note = '', weightLbs = null } = {}) {
  const blob = await resizeImage(file);
  const rec = { id: `p_${Date.now()}`, date: Date.now(), blob, note: String(note).slice(0, 80), weightLbs };
  await tx('photos', 'readwrite', (st) => st.put(rec));
  return rec;
}

export async function listPhotos() {
  const all = await tx('photos', 'readonly', (st) => st.getAll());
  return (all || []).sort((a, b) => b.date - a.date);
}

export async function deletePhoto(id) {
  await tx('photos', 'readwrite', (st) => st.delete(id));
}

export async function writeStatus(status) {
  try { await tx('meta', 'readwrite', (st) => st.put(status, 'status')); } catch { /* ignore */ }
}
