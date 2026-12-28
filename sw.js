// Saves the whole app on the first visit, then serves it from this device.

// The block below is written by `node scripts/update-sw.js`. Don't edit it by hand.
// <generated>
const VERSION = '54fbf6707a72';
const FILES = {
  'app/app.css': 'sha256-NJ5+NAVYMUMAxITsaJqyz27XCd/hOzxFCUcF+4Bs1X8=',
  'app/awake.js': 'sha256-v8MHJtX9Y2rM1ZaaP1BLQ6AT0BlB0a9K0j8RVNrRObs=',
  'app/backup.js': 'sha256-FwNpxU6JSu6zqZxnTUT0rqOuyjflXe1jFH0dWXMfGGY=',
  'app/band-box.js': 'sha256-7oTHdkKxOv+fTF1XfMVA6cbXRle2Qy7JSMNBDKpnQcw=',
  'app/choices.js': 'sha256-CRHdYQ618ID5FBhZfg5ph/9jbM8pS/4P2uDKkxjJH6U=',
  'app/dates.js': 'sha256-IwP+UL7afedFoXNyhMzgFeUhyZb9cd73uGGKstEGlpM=',
  'app/dom.js': 'sha256-EQjd58vYQzMdofHD2gFBPX95zLb4AsBkFLN0D6SW4dI=',
  'app/lesson-parts.js': 'sha256-SdeP8rHIkTwWx7A7hGpALxGSI4iUf4LHI7ukquND8Sk=',
  'app/lessons.js': 'sha256-u/vmWE+imyQhMIaXndF5pQUBWd4KlRULOKoM+owlZ3E=',
  'app/log-form.js': 'sha256-uxlz4rXvoi2gKg0b8hhtY7gniE2WZ13+lbEh9XiNwsY=',
  'app/main.js': 'sha256-BO1xoNgJa5vy70md7LFh0EjAf+PVx1P3ehX1CEcLRUs=',
  'app/neck-parts.js': 'sha256-X6GZ52ju1CmGphmVVSJs/2mj8oUIjmUthI8Cx8nC9Zo=',
  'app/path.js': 'sha256-sYapxaIrrQZnAK9eXLc+OtNabSVkZPVDwCd1mjwgzNo=',
  'app/practice.js': 'sha256-d2hEnm+m0qpxdHEYBP5GBEsS61gk2+KzjwpmTnpGGzI=',
  'app/router.js': 'sha256-5NvMbTsEtKzkQjOF0SUXX2gYapRE1O2ZXbu1+H75DLA=',
  'app/steps.js': 'sha256-aWl5v5wruWqPS197ZnqZOFEAB8droimQvtj6twFs+yc=',
  'app/storage.js': 'sha256-awUmwKRlAeSjoPq/5qrdI8h7TYvRMrRhhq+a60NTHbI=',
  'app/themes.css': 'sha256-5R3eE9Kdk83nK6waYflpeU12QF/Kcc6csSkEyX32KzU=',
  'app/updates.js': 'sha256-ZyxTHGBvzN1Dp0UDTj8j7+igKU+eITyaSbqUQ5CXPbs=',
  'app/views/library.js': 'sha256-EB+kzwkQvsX2erPfQi/tYMz5ujfWQ9Ij9UJ9zXH9cjs=',
  'app/views/log.js': 'sha256-3omPjhOIMO6EZVUZnQL8/kV7SPwgXSrYDiGLUk5cy6M=',
  'app/views/neck.js': 'sha256-h4zaOaVXRBrrmYLeVxGLofMvUSZMh5C67jG0BmDzFAQ=',
  'app/views/today.js': 'sha256-xXUC7AcFt2Am2NDCCNcbJJR6hED4DDu9GKFBYfFYZFQ=',
  'fonts/barlow-400.woff2': 'sha256-7No97OzqaRjRk4esidqgSPrTRcu7QqvbyKFRpr3PXjo=',
  'fonts/barlow-500.woff2': 'sha256-K7UvtPwG9yu0IH0O85YVMK4n+5zdvaVYHXCxS6ROPU4=',
  'fonts/barlow-600.woff2': 'sha256-h76iPqqutp7SpodzTNtU6N03+avQKxlQHXRKIOFU53o=',
  'fonts/barlow-condensed-600.woff2': 'sha256-HbG/x8fm7d4dd+rfBKh7T6oHTnmjs8+BNPptHgVT46c=',
  'fonts/barlow-condensed-700.woff2': 'sha256-ewoaZDeeCQOQuCfm7Cox2IKeTLoijF13kYTttzutjt8=',
  'icons/icon-192.png': 'sha256-0P9qIsFCA2J6iaSw8yYclVMMRxfuFcp+P+hjEYxdlos=',
  'icons/icon-512.png': 'sha256-TjmkDWvc/Gm+2c88qCheXPU4krcphnSzuu65EaRkgzQ=',
  'icons/icon-maskable-512.png': 'sha256-0gt0lYC3uKPzRNLwpXJlSEK4XIhAI7ofaUJfEw9CCTc=',
  'icons/icon.svg': 'sha256-hRcykDJXp5i55EwjLEA7+h80YTbaaEqpnioM28MDb/c=',
  'icons/settings.svg': 'sha256-vwcuvr0YA68kd7RixgK3EscwBcpJy2Zn7QMEI1lOC7I=',
  'index.html': 'sha256-1EqBCaN4Hie3vtsypvjlQ/KHmG2VGrTSEDTahBrOAME=',
  'manifest.webmanifest': 'sha256-d5rkEV7YFmAHl3b6kg4wGPpJTqhEcTc15lFK0nwOUNY=',
  'modules/index.json': 'sha256-aG2Y3RZ9RhH72V+qfsid6shWCAxqMDp7FEpwEfVg/dk=',
  'modules/jam/lessons/jam-a-1.json': 'sha256-KU9gQ7QG60zwEZ2QXDPy2BV/ybtzYcIz7KRqQPcDTg0=',
  'modules/jam/lessons/jam-a-2.json': 'sha256-toNMry94b8/MKxUsudixdVINQhahffxYltEzpdgH644=',
  'modules/jam/lessons/jam-a-3.json': 'sha256-6MxXx4OzuYRf1GYtH6ad2nfSm4L1Bx+G6ySBD2ZQDl8=',
  'modules/jam/lessons/jam-a-4.json': 'sha256-TL+QJF1zELGGKQrtsFNsSQerWoI91RbQz6aZoMOh6o0=',
  'modules/jam/lessons/jam-c-1.json': 'sha256-EUjjmu/x+CpWI1GXNkQ4Oh0LFKmyDh7Uw2yQRdPBVXg=',
  'modules/jam/lessons/jam-c-2.json': 'sha256-pIqIVqOo4+IXaSs0pJxQULQNaG94XcBaR55FYauyBqs=',
  'modules/jam/lessons/jam-c-3.json': 'sha256-zfnVlg3BB/yht26sZiEc2J0YYYi3UZR5Ox0MjAbtP20=',
  'modules/jam/lessons/jam-c-4.json': 'sha256-rGei2olPhlxnEOHSY99it/pAS1TeuoSEt7LcKLukJ2U=',
  'modules/jam/lessons/jam-d-1.json': 'sha256-036P8EXlO4jd7nYk7BPdaGC7YFYipl6zbZBydA1jDF0=',
  'modules/jam/lessons/jam-d-2.json': 'sha256-Zoa2M3hll8Iw8SOI8gLES/Trj0OFEqyx7J0K7XmSQr8=',
  'modules/jam/lessons/jam-d-3.json': 'sha256-4Zy4B/RP0Z/dseyxc0VrrmNCBJjEcFZb+WNCH/aYpH4=',
  'modules/jam/lessons/jam-d-4.json': 'sha256-OLV+yQl0qcLjkcys1gc+UG46FzvgL4Wcw3+4ooxi6Ko=',
  'modules/jam/lessons/jam-e-1.json': 'sha256-5pBSx2NKXF/BHEgwTbJbdJXLwXJYOjvJ4S4JIt1n8wI=',
  'modules/jam/lessons/jam-e-2.json': 'sha256-/l2qgbP4FR6IEy8MavBAJYiwpZ/3EYDXQVHwFikSzLo=',
  'modules/jam/lessons/jam-e-3.json': 'sha256-iiUVueQT6Ifl/xBOQzpwBeLfTBuW52LX+Sru7hbUCK4=',
  'modules/jam/lessons/jam-e-4.json': 'sha256-ta6iTcDqlx0x4VXxP3PVbKDMnT/M7kMX0j6IYsT7dn0=',
  'modules/jam/lessons/jam-g-1.json': 'sha256-L++KPWS+LqSga4ab82NYv8fmC2kBxx2/8PCulLaa9WI=',
  'modules/jam/lessons/jam-g-2.json': 'sha256-dANWtn1QGePsETIM0dAAx8m6IoiFUIaAVab232DQA9U=',
  'modules/jam/lessons/jam-g-3.json': 'sha256-VO74c6iIvvy5jJgnuGFQpRzTsMTVmAAQkbtxUPkCEEE=',
  'modules/jam/lessons/jam-g-4.json': 'sha256-0pgFm+1le4yy5tWf0Z8LaO7BM1HmdaWfmlC5XOwAyXM=',
  'modules/jam/module.json': 'sha256-dOpaoatt0Q+lunWH17J+wfYE0aZgdEZIz9A1tht425Y=',
  'theory/boxes.js': 'sha256-JlHRhKdGiq5LIcgeCCZXDa3AbXocfvjwnqx/uxHDc9A=',
  'theory/caged.js': 'sha256-NU0Lb5NlyjGsaRei8VOD79FDnSOWgNiN1q4sCQI423g=',
  'theory/keys.js': 'sha256-imYFCx2PgylUb0/EAdNKikL+SzE1PlJMUFbL6SzTYaA=',
  'theory/notes.js': 'sha256-z+cL+4+9UKv01Eao85pVYSxqOfGdSQs/Lqeo8qkT3Yk=',
  'tools/band-settings.js': 'sha256-X0yjPlAA29Nxf0L4H7uI9FiCfxfI06GGn/d07qhedg4=',
  'tools/band.js': 'sha256-lcVMVqMAdufinfD9eWvOgHHaJ3HR/ifiPRjTCW5UjJ0=',
  'tools/fretboard.js': 'sha256-jkDMOhpRgmqsZt3MTzUxdqBTfBHMCevYxTi9uTgrjxQ=',
  'tools/metronome.js': 'sha256-V3iamqUKZGEYYrQy4S+qZ1S9Oo7cxCd0QfUoTP0R2mg=',
  'tools/sound.js': 'sha256-E/nUTnaAfJ2cqnb+VIBCi1gMSD6g1D5wsrefNd1aeoo=',
  'tools/tab.js': 'sha256-7UopxcUKf1q+bgMwt0xrYpblR+KHxqLIgwLYtKFx7q0=',
  'tools/timer.js': 'sha256-4Tv3mmINz3+tg8yK7d/5odfHF1FQkl5NyCLLLH5MTdo=',
};
// </generated>

// Other projects on the same github.io address share this storage,
// so only ever touch caches that start with this prefix.
const PREFIX = 'openjam-guitar-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil(saveEverything());
});

// Just after a release, the website can briefly serve a mix of old and new files.
// The browser refuses any file that doesn't match its fingerprint. The install then
// fails as a whole, the version already on this device carries on, and it tries again later.
async function saveEverything() {
  const cache = await caches.open(CACHE);
  await Promise.all(Object.entries(FILES).map(async ([file, integrity]) => {
    const response = await fetch(`${file}?v=${VERSION}`, { cache: 'reload', integrity });
    if (!response.ok) throw new Error(`Could not download ${file}`);
    await cache.put(file, response);
  }));
}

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
  if (!url.href.startsWith(self.registration.scope) || !Object.hasOwn(FILES, path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url.href)) ?? fetch(event.request);
  })());
});
