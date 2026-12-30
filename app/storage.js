// Practice sessions and settings, kept in IndexedDB on this device.

import { BAND_DEFAULTS } from '../tools/band-settings.js';

const DB_NAME = 'openjam-guitar';
const DB_VERSION = 1;
const DEFAULT_SETTINGS = { weeklyTarget: 3, pulseNote: 4, bandLevel: 3, jamLevel: 3, jamProgression: 0, neckFollow: 1, jamFollow: 1, notesStrings: 1, notesShow: 0, notesLevel: 0, ...BAND_DEFAULTS };

let opening;

function open() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('sessions', { keyPath: 'id' }).createIndex('ts', 'ts');
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => {
      const db = request.result;
      const reopenNextTime = () => { opening = undefined; };
      // Let a newer version of the app in another tab upgrade the database.
      db.onversionchange = () => { db.close(); reopenNextTime(); };
      db.onclose = reopenNextTime;
      resolve(db);
    };
    request.onerror = () => { opening = undefined; reject(request.error); };
  });
  return opening;
}

// Runs `work` in one transaction: either all of it is saved or none of it is.
async function transact(stores, mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const result = work(tx);
    tx.oncomplete = () => resolve(result?.());
    tx.onabort = () => reject(tx.error);
  });
}

/** All sessions, oldest first. */
export function getSessions() {
  return transact(['sessions'], 'readonly', (tx) => {
    const request = tx.objectStore('sessions').index('ts').getAll();
    return () => request.result;
  });
}

export function getSettings() {
  return transact(['settings'], 'readonly', (tx) => {
    const store = tx.objectStore('settings');
    const keys = store.getAllKeys();
    const values = store.getAll();
    return () => ({
      ...DEFAULT_SETTINGS,
      ...Object.fromEntries(keys.result.map((key, i) => [key, values.result[i]])),
    });
  });
}

/** Adds sessions (replacing any with the same id) and settings, all or nothing. */
export function save({ sessions = [], settings = {} }) {
  return transact(['sessions', 'settings'], 'readwrite', (tx) => {
    for (const session of sessions) tx.objectStore('sessions').put(session);
    for (const [key, value] of Object.entries(settings)) tx.objectStore('settings').put(value, key);
  });
}
