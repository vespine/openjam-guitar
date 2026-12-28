// Saves the whole app on the first visit, then serves it from this device.

// The block below is written by `node scripts/update-sw.js`. Don't edit it by hand.
// <generated>
const VERSION = '1372e32ad3b9';
const FILES = [
  'app/app.css',
  'app/awake.js',
  'app/backup.js',
  'app/choices.js',
  'app/dom.js',
  'app/lessons.js',
  'app/main.js',
  'app/neck-parts.js',
  'app/practice.js',
  'app/router.js',
  'app/storage.js',
  'app/themes.css',
  'app/updates.js',
  'app/views/library.js',
  'app/views/log.js',
  'app/views/neck.js',
  'app/views/today.js',
  'fonts/barlow-400.woff2',
  'fonts/barlow-500.woff2',
  'fonts/barlow-600.woff2',
  'fonts/barlow-condensed-600.woff2',
  'fonts/barlow-condensed-700.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon.svg',
  'index.html',
  'manifest.webmanifest',
  'modules/index.json',
  'modules/jam/lessons/jam-a-1.json',
  'modules/jam/lessons/jam-a-2.json',
  'modules/jam/lessons/jam-a-3.json',
  'modules/jam/lessons/jam-a-4.json',
  'modules/jam/lessons/jam-c-1.json',
  'modules/jam/lessons/jam-c-2.json',
  'modules/jam/lessons/jam-c-3.json',
  'modules/jam/lessons/jam-c-4.json',
  'modules/jam/lessons/jam-d-1.json',
  'modules/jam/lessons/jam-d-2.json',
  'modules/jam/lessons/jam-d-3.json',
  'modules/jam/lessons/jam-d-4.json',
  'modules/jam/lessons/jam-e-1.json',
  'modules/jam/lessons/jam-e-2.json',
  'modules/jam/lessons/jam-e-3.json',
  'modules/jam/lessons/jam-e-4.json',
  'modules/jam/lessons/jam-g-1.json',
  'modules/jam/lessons/jam-g-2.json',
  'modules/jam/lessons/jam-g-3.json',
  'modules/jam/lessons/jam-g-4.json',
  'modules/jam/module.json',
  'theory/boxes.js',
  'theory/caged.js',
  'theory/keys.js',
  'theory/notes.js',
  'tools/fretboard.js',
  'tools/metronome.js',
  'tools/sound.js',
  'tools/tab.js',
  'tools/timer.js',
];
// </generated>

// Other projects on the same github.io address share this storage,
// so only ever touch caches that start with this prefix.
const PREFIX = 'openjam-guitar-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  // 'reload' skips the browser's own cache, which could still hold old files.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'use-new-version') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  const path = url.href.slice(self.registration.scope.length);
  if (!url.href.startsWith(self.registration.scope) || !FILES.includes(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url.href)) ?? fetch(event.request);
  })());
});
