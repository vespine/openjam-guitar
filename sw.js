// Saves the whole app on the first visit, then serves it from this device.

// The block below is written by `node scripts/update-sw.js`. Don't edit it by hand.
// <generated>
const VERSION = 'bd6dc8c804bd';
const FILES = {
  'app/app.css': 'sha256-VWHetuLlBu5dI+AOlJwgM4KEiSbppCEcbcieuZl/w7E=',
  'app/awake.js': 'sha256-v8MHJtX9Y2rM1ZaaP1BLQ6AT0BlB0a9K0j8RVNrRObs=',
  'app/backup.js': 'sha256-JvCAPupWo3o1FGcgFyHxSonviFXOy6ywBsTF5ris2nE=',
  'app/choices.js': 'sha256-CRHdYQ618ID5FBhZfg5ph/9jbM8pS/4P2uDKkxjJH6U=',
  'app/dates.js': 'sha256-IwP+UL7afedFoXNyhMzgFeUhyZb9cd73uGGKstEGlpM=',
  'app/dom.js': 'sha256-EQjd58vYQzMdofHD2gFBPX95zLb4AsBkFLN0D6SW4dI=',
  'app/lesson-parts.js': 'sha256-tW98gLPJDtjk4/1LW/gj+rQ1+VTy0BJBtH2AexIRd8w=',
  'app/lessons.js': 'sha256-u/vmWE+imyQhMIaXndF5pQUBWd4KlRULOKoM+owlZ3E=',
  'app/log-form.js': 'sha256-uxlz4rXvoi2gKg0b8hhtY7gniE2WZ13+lbEh9XiNwsY=',
  'app/main.js': 'sha256-BO1xoNgJa5vy70md7LFh0EjAf+PVx1P3ehX1CEcLRUs=',
  'app/neck-parts.js': 'sha256-3geDUxCASJFmj99e4U+sNMW1DT3oQzBqujvW78LvkJo=',
  'app/path.js': 'sha256-sYapxaIrrQZnAK9eXLc+OtNabSVkZPVDwCd1mjwgzNo=',
  'app/practice.js': 'sha256-d2hEnm+m0qpxdHEYBP5GBEsS61gk2+KzjwpmTnpGGzI=',
  'app/router.js': 'sha256-5NvMbTsEtKzkQjOF0SUXX2gYapRE1O2ZXbu1+H75DLA=',
  'app/storage.js': 'sha256-HyrgHyRNpL7Et4oAjHtYbaOuw0E3nAPPdQ8yoxZjn5M=',
  'app/themes.css': 'sha256-5R3eE9Kdk83nK6waYflpeU12QF/Kcc6csSkEyX32KzU=',
  'app/updates.js': 'sha256-ZyxTHGBvzN1Dp0UDTj8j7+igKU+eITyaSbqUQ5CXPbs=',
  'app/views/library.js': 'sha256-OJ8nntebOywtJN33O1gV3Hx5V/q5FmxtKF3aKRH/zC4=',
  'app/views/log.js': 'sha256-3omPjhOIMO6EZVUZnQL8/kV7SPwgXSrYDiGLUk5cy6M=',
  'app/views/neck.js': 'sha256-h4zaOaVXRBrrmYLeVxGLofMvUSZMh5C67jG0BmDzFAQ=',
  'app/views/today.js': 'sha256-Tw3I1NdnX9whrgDjLyk7YYKNBHEee+ki1wXIfylUlCM=',
  'fonts/barlow-400.woff2': 'sha256-7No97OzqaRjRk4esidqgSPrTRcu7QqvbyKFRpr3PXjo=',
  'fonts/barlow-500.woff2': 'sha256-K7UvtPwG9yu0IH0O85YVMK4n+5zdvaVYHXCxS6ROPU4=',
  'fonts/barlow-600.woff2': 'sha256-h76iPqqutp7SpodzTNtU6N03+avQKxlQHXRKIOFU53o=',
  'fonts/barlow-condensed-600.woff2': 'sha256-HbG/x8fm7d4dd+rfBKh7T6oHTnmjs8+BNPptHgVT46c=',
  'fonts/barlow-condensed-700.woff2': 'sha256-ewoaZDeeCQOQuCfm7Cox2IKeTLoijF13kYTttzutjt8=',
  'icons/icon-192.png': 'sha256-0P9qIsFCA2J6iaSw8yYclVMMRxfuFcp+P+hjEYxdlos=',
  'icons/icon-512.png': 'sha256-TjmkDWvc/Gm+2c88qCheXPU4krcphnSzuu65EaRkgzQ=',
  'icons/icon-maskable-512.png': 'sha256-0gt0lYC3uKPzRNLwpXJlSEK4XIhAI7ofaUJfEw9CCTc=',
  'icons/icon.svg': 'sha256-hRcykDJXp5i55EwjLEA7+h80YTbaaEqpnioM28MDb/c=',
  'index.html': 'sha256-1EqBCaN4Hie3vtsypvjlQ/KHmG2VGrTSEDTahBrOAME=',
  'manifest.webmanifest': 'sha256-d5rkEV7YFmAHl3b6kg4wGPpJTqhEcTc15lFK0nwOUNY=',
  'modules/index.json': 'sha256-aG2Y3RZ9RhH72V+qfsid6shWCAxqMDp7FEpwEfVg/dk=',
  'modules/jam/lessons/jam-a-1.json': 'sha256-gJW8UIOzp8qK/av6YKCD1YwvXBMk3nBSiQIzUOoz8Uw=',
  'modules/jam/lessons/jam-a-2.json': 'sha256-MXO2q1MKz9GDbelD3cceTJYIgkYZCQXutFNI3QQBBu4=',
  'modules/jam/lessons/jam-a-3.json': 'sha256-Jto2a+NVc0wSEcATZ2U12y/CZS8JXdQSh0NN8nbc0hk=',
  'modules/jam/lessons/jam-a-4.json': 'sha256-VdL7n1PMiQwssYrD6tiSFLmMjUt8J+ONweCcohENDIY=',
  'modules/jam/lessons/jam-c-1.json': 'sha256-5MVlMBqVhdlbrSCKrp3crOwQYfdHy2bqKYzYjFyoCCI=',
  'modules/jam/lessons/jam-c-2.json': 'sha256-pe/JOHLJuObYSAuBFlaZAFWN6dqsOFS07iez/ZOXlrw=',
  'modules/jam/lessons/jam-c-3.json': 'sha256-UAIz68dcH7lEe/1oKcUq5/RveiGjRBg+LKu0dfuGZO0=',
  'modules/jam/lessons/jam-c-4.json': 'sha256-BPkL3vtdWjKd7CK2Bx2GN28nuEOr2uhOTsCgRG+E8E0=',
  'modules/jam/lessons/jam-d-1.json': 'sha256-NiBVM24/MWBQYuibl6CaTxWocnc6wvk2T1cM6O9Jpcs=',
  'modules/jam/lessons/jam-d-2.json': 'sha256-Badu7KSqTXYHs0P0/F10Jv9JDeeyXUtIu/2i1wyc0qg=',
  'modules/jam/lessons/jam-d-3.json': 'sha256-+c6sahu0hpaY6srXTAo6SsHxOB0ivu3MXBuGFYExo18=',
  'modules/jam/lessons/jam-d-4.json': 'sha256-6wZxywr/cbJzKtMssL8gJtSxltbNVvqm93dfyGfM4+4=',
  'modules/jam/lessons/jam-e-1.json': 'sha256-xr3lwSl9LDxmbASTK8rmiclAXkbSUifuLiGp177gNXg=',
  'modules/jam/lessons/jam-e-2.json': 'sha256-xF1JBmaMMFbHqlWYErcDSJFUWezmsXw2ejUfgi+AjkM=',
  'modules/jam/lessons/jam-e-3.json': 'sha256-EgoAmgVZvsJsFxUhJcq4NQdUetqwB/aUu/E0h+Sa8YQ=',
  'modules/jam/lessons/jam-e-4.json': 'sha256-C3h2xeVkVgNDEHjCiiAIJTi/wNAJ9J9f0scVpR2jwIw=',
  'modules/jam/lessons/jam-g-1.json': 'sha256-AFr0Yk64wFsSEpHvgXrTXo/BME4AyIECGdRMSpx+JxA=',
  'modules/jam/lessons/jam-g-2.json': 'sha256-Pg668X+tRBs8YzGRsfbJr+63lS0FXu9A7sKOkatdt+M=',
  'modules/jam/lessons/jam-g-3.json': 'sha256-myiFrXrNIhr3NaFXnXsEjmiwH7EYNLp2AtOT/D+a0cg=',
  'modules/jam/lessons/jam-g-4.json': 'sha256-qkAV+ws3t0FKvu5irRcyiZEVNl3yxDFLpTtWj6MDGIU=',
  'modules/jam/module.json': 'sha256-dOpaoatt0Q+lunWH17J+wfYE0aZgdEZIz9A1tht425Y=',
  'theory/boxes.js': 'sha256-JlHRhKdGiq5LIcgeCCZXDa3AbXocfvjwnqx/uxHDc9A=',
  'theory/caged.js': 'sha256-NU0Lb5NlyjGsaRei8VOD79FDnSOWgNiN1q4sCQI423g=',
  'theory/keys.js': 'sha256-imYFCx2PgylUb0/EAdNKikL+SzE1PlJMUFbL6SzTYaA=',
  'theory/notes.js': 'sha256-z+cL+4+9UKv01Eao85pVYSxqOfGdSQs/Lqeo8qkT3Yk=',
  'tools/fretboard.js': 'sha256-jkDMOhpRgmqsZt3MTzUxdqBTfBHMCevYxTi9uTgrjxQ=',
  'tools/metronome.js': 'sha256-XAmkilHR3IB9/oY+4VY1Q58LLQbGmH90OmTL3Ym+piM=',
  'tools/sound.js': 'sha256-t5EXqCThvHNGZeL9Bc7Cc/qVLkV2SNVf3y3l6578h5E=',
  'tools/tab.js': 'sha256-7UopxcUKf1q+bgMwt0xrYpblR+KHxqLIgwLYtKFx7q0=',
  'tools/timer.js': 'sha256-QLzhKTOfzJvb5kf3uOQ8uINEgAXf7fCF/KSYKRCqheI=',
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
