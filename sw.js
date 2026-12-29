// Saves the whole app on the first visit, then serves it from this device.

// The block below is written by `node scripts/update-sw.js`. Don't edit it by hand.
// <generated>
const VERSION = '8f0d767ad099';
const FILES = {
  'app/app.css': 'sha256-2sh2QoeUIbLNdSCXXTwmRRe9nShD0WOmPOyCpINIR+4=',
  'app/awake.js': 'sha256-v8MHJtX9Y2rM1ZaaP1BLQ6AT0BlB0a9K0j8RVNrRObs=',
  'app/backup.js': 'sha256-FE3ZeEcOPP9JQMW3622aUnxms2QcxlWVBrNMQlRNX5o=',
  'app/band-box.js': 'sha256-pbNDKdZCOTBHp6qHKHOQyEdJ/B6+JoA+y5AAuLf26k8=',
  'app/choices.js': 'sha256-CRHdYQ618ID5FBhZfg5ph/9jbM8pS/4P2uDKkxjJH6U=',
  'app/dates.js': 'sha256-IwP+UL7afedFoXNyhMzgFeUhyZb9cd73uGGKstEGlpM=',
  'app/dom.js': 'sha256-EQjd58vYQzMdofHD2gFBPX95zLb4AsBkFLN0D6SW4dI=',
  'app/follow.js': 'sha256-XsvN5IR2TA+4lxPFXzQhcgJsYuR9CQvQ1uCH/nLRMHQ=',
  'app/lesson-parts.js': 'sha256-S8GJSU9luoCLyDQD+VlTIVrIYE/ZcOAr3NvTJJVqjDk=',
  'app/lessons.js': 'sha256-u/vmWE+imyQhMIaXndF5pQUBWd4KlRULOKoM+owlZ3E=',
  'app/log-form.js': 'sha256-uxlz4rXvoi2gKg0b8hhtY7gniE2WZ13+lbEh9XiNwsY=',
  'app/main.js': 'sha256-bQNBsdlSLftscZ6efUdUa38vVHGYfYkI501dlZF/j1w=',
  'app/neck-parts.js': 'sha256-ENKsvJRbldKH5gkxQqfxhKMu13iyWy2YQkYstMsZf0o=',
  'app/path.js': 'sha256-doKFK8Utz7Hrn0y1JiebxLwHPEsmTI/q8fkoz0Cs9jw=',
  'app/practice.js': 'sha256-6rCYfha48gdjAWTegLk8P+A+JVmkK4KT+kT2uXTtWj0=',
  'app/progress-parts.js': 'sha256-mXTo0Hh7ost/9/mdVmQiZvp96sXmPpxlRwpPGzw8Q8M=',
  'app/progress.js': 'sha256-6GwVN+ih0YYz1Ikw1JHV7DOW5i7keDFQG/bkJouhDfg=',
  'app/progression-box.js': 'sha256-gO2Ie927nG2viuUL4IZlT/FDw+W4FHBlwHILIEoxDEM=',
  'app/router.js': 'sha256-fHw0/sWEnfPqywyqTuD3eX099yIDf03CHsGz9xHQgtU=',
  'app/session-text.js': 'sha256-SCiX+hk9acNu+CqKFAZnRGg8Q64Nk2Z9q14OtGzuiZs=',
  'app/steps.js': 'sha256-aWl5v5wruWqPS197ZnqZOFEAB8droimQvtj6twFs+yc=',
  'app/storage.js': 'sha256-Yw5FmS+wcqcbqFie5N8VlykYC+InyJ0iglmNSrEt5gQ=',
  'app/themes.css': 'sha256-5R3eE9Kdk83nK6waYflpeU12QF/Kcc6csSkEyX32KzU=',
  'app/turns.js': 'sha256-5GPO9CZF4yWJxHS18liZMahWaQUAgKj9fxUIZo6t/wI=',
  'app/updates.js': 'sha256-ZyxTHGBvzN1Dp0UDTj8j7+igKU+eITyaSbqUQ5CXPbs=',
  'app/views/jam.js': 'sha256-eABbIIQDKy/NiVeSv7p02BY2mKlp0/LbMFkavuxXB+s=',
  'app/views/library.js': 'sha256-xRIt1rv98PXSn6HDpa6XExJYlXWNTFU0qOaTIG/61Hk=',
  'app/views/log.js': 'sha256-WO8n8qoG+SsQH623jjs42tJ3UH08EeT8jsvCK5N3uUA=',
  'app/views/today.js': 'sha256-lUskdwTfijAA2h2JRARX6HDof3miVVijVfHfLKXyWGg=',
  'fonts/barlow-400.woff2': 'sha256-7No97OzqaRjRk4esidqgSPrTRcu7QqvbyKFRpr3PXjo=',
  'fonts/barlow-500.woff2': 'sha256-K7UvtPwG9yu0IH0O85YVMK4n+5zdvaVYHXCxS6ROPU4=',
  'fonts/barlow-600.woff2': 'sha256-h76iPqqutp7SpodzTNtU6N03+avQKxlQHXRKIOFU53o=',
  'fonts/barlow-condensed-600.woff2': 'sha256-HbG/x8fm7d4dd+rfBKh7T6oHTnmjs8+BNPptHgVT46c=',
  'fonts/barlow-condensed-700.woff2': 'sha256-ewoaZDeeCQOQuCfm7Cox2IKeTLoijF13kYTttzutjt8=',
  'icons/edit.svg': 'sha256-27x7eZXSH46g1BKpZd7X6P/jPY0mQzejz95Q6aPbfo8=',
  'icons/icon-192.png': 'sha256-0P9qIsFCA2J6iaSw8yYclVMMRxfuFcp+P+hjEYxdlos=',
  'icons/icon-512.png': 'sha256-TjmkDWvc/Gm+2c88qCheXPU4krcphnSzuu65EaRkgzQ=',
  'icons/icon-maskable-512.png': 'sha256-0gt0lYC3uKPzRNLwpXJlSEK4XIhAI7ofaUJfEw9CCTc=',
  'icons/icon.svg': 'sha256-hRcykDJXp5i55EwjLEA7+h80YTbaaEqpnioM28MDb/c=',
  'icons/settings.svg': 'sha256-vwcuvr0YA68kd7RixgK3EscwBcpJy2Zn7QMEI1lOC7I=',
  'index.html': 'sha256-pFT+g1yz9A00qcVGwBQ/0+b4OS4kcl1uYQSCFyjD5mI=',
  'manifest.webmanifest': 'sha256-d5rkEV7YFmAHl3b6kg4wGPpJTqhEcTc15lFK0nwOUNY=',
  'modules/index.json': 'sha256-aG2Y3RZ9RhH72V+qfsid6shWCAxqMDp7FEpwEfVg/dk=',
  'modules/jam/lessons/jam-a-1.json': 'sha256-eSTOhikL42eOlFWd3vNUe0riLQ3EX3jn5AM3wSmFsB0=',
  'modules/jam/lessons/jam-a-2.json': 'sha256-0u6fs/03mejiTFqX5esFXgqpCPyJNT59ubm9ULpLZJs=',
  'modules/jam/lessons/jam-a-3.json': 'sha256-fddKwgpytmKSIACkODAX2SBUV9RXS0B+vRQtxAFpjWQ=',
  'modules/jam/lessons/jam-a-4.json': 'sha256-70APPtxFPwPHfNabrCxVLwMExjp+BzaBNolBagE2bv4=',
  'modules/jam/lessons/jam-bb-1.json': 'sha256-aoF74942tmQKkUMKr++Hh/4zqq1GlVCZEhf9CPQqndY=',
  'modules/jam/lessons/jam-bb-2.json': 'sha256-h9I3EQj+OQLRXoLddTISwBOTvcH+TrHFYM+jHMxAWrY=',
  'modules/jam/lessons/jam-bb-3.json': 'sha256-b5gLLsBjloRgA8mlNDUzJjITsuRnIGjvLuPqDZmg+Ik=',
  'modules/jam/lessons/jam-bb-4.json': 'sha256-+u5cXEI30ezjQ+I+/7tRkFaaWdEVzqY8XIbO7pOPAKk=',
  'modules/jam/lessons/jam-c-1.json': 'sha256-iS3D2ABZ8Hw1q1jmCm6c7bS9fpEWeuxRjnmLA7Q1Erc=',
  'modules/jam/lessons/jam-c-2.json': 'sha256-HGjZAmSqyq2SN5UQpPt9FnvS7PHUIMXMEpTtocw3agE=',
  'modules/jam/lessons/jam-c-3.json': 'sha256-A9XYKSq84MdwFu81pDXIzfWBX7t4sFw8CECsRMS4F6M=',
  'modules/jam/lessons/jam-c-4.json': 'sha256-MVgvPZ/bV8311p7BXCEREbVOGt3EMxc6m4tGaAFEkpc=',
  'modules/jam/lessons/jam-d-1.json': 'sha256-YiV97vnATGmZZRpcoxPiQonSZcjnWPCoizIgyrwwi0Y=',
  'modules/jam/lessons/jam-d-2.json': 'sha256-BQ16PQoyElDJ0yfdB2tjDoGFDlQQkkUPQcEanodWoy4=',
  'modules/jam/lessons/jam-d-3.json': 'sha256-d3qxxHOH7xA/MQbF4BQCTqoXFwrSLk1Wvolk4AYuPsQ=',
  'modules/jam/lessons/jam-d-4.json': 'sha256-nGjc8A3XbDLJawU+beaDsefOLqOZHPxfW76ZgclHjkA=',
  'modules/jam/lessons/jam-e-1.json': 'sha256-iPKbtPgO7fnuWf8CqtmDTQMxzX7DgaprsfAlEX8M2Kg=',
  'modules/jam/lessons/jam-e-2.json': 'sha256-qe3cMeQj7Kn+2fNa6ayEEg2jUsazOkzlkHfnLO3uPo8=',
  'modules/jam/lessons/jam-e-3.json': 'sha256-8v9PZa49iZ8zqXqf+reS+08SjRr/V7FONtr1DLz9XVw=',
  'modules/jam/lessons/jam-e-4.json': 'sha256-oeFwrEAKaQNZ5AaSSsrzljq4ka+F0TjYq+JKi+81YiU=',
  'modules/jam/lessons/jam-f-1.json': 'sha256-/W8ikYkT0Ts8zEwWdG458Y0DifFlQouietMGwPDZ2Pc=',
  'modules/jam/lessons/jam-f-2.json': 'sha256-jcbwSSZBrhqtN5sJ1IHJ8rQabiM7K5zSqdSw96mPGQo=',
  'modules/jam/lessons/jam-f-3.json': 'sha256-6CO6iuFEB1gEOjczqsv+BB2ZjHq1maa8p+JTP4SywnM=',
  'modules/jam/lessons/jam-f-4.json': 'sha256-DJC+USwhRjGLoCBGJY+PAJPS4XtkVsRYkXqGqOhIuIQ=',
  'modules/jam/lessons/jam-g-1.json': 'sha256-PBRa/X8T0S9rNRQ+CRfGKNrn32JGNXzu2FlUQ0rxn84=',
  'modules/jam/lessons/jam-g-2.json': 'sha256-vvIUby1VPcKJZBL3L+aDQdLRCb/DZ8quXT28gwvXorQ=',
  'modules/jam/lessons/jam-g-3.json': 'sha256-XcwhPX5EhEQlEd0PXvb/xNVo60iyGXXLK+hSLiks/4w=',
  'modules/jam/lessons/jam-g-4.json': 'sha256-ij5zqqy97iW216QZfd985UpRHDhw/zDvEkWEbSm2nTc=',
  'modules/jam/module.json': 'sha256-0UXFRBataXNmv48QImpdUavL/A1JGuQVc8IAdA8df+k=',
  'theory/boxes.js': 'sha256-JlHRhKdGiq5LIcgeCCZXDa3AbXocfvjwnqx/uxHDc9A=',
  'theory/caged.js': 'sha256-3CRKFX9zFMUQCzgXcDQQ8ruXYiBr+lLccCfhb7OdbS4=',
  'theory/keys.js': 'sha256-jKqQg8Ddm8HDUT+Ih0n3k5eXd4iaja8X1e5lNbhPQuc=',
  'theory/notes.js': 'sha256-z+cL+4+9UKv01Eao85pVYSxqOfGdSQs/Lqeo8qkT3Yk=',
  'tools/arranger.js': 'sha256-X+o+uh/VSyQUmKVqOw7YOZA9xOgeePJxRVRIjxaGXd0=',
  'tools/band-settings.js': 'sha256-X0yjPlAA29Nxf0L4H7uI9FiCfxfI06GGn/d07qhedg4=',
  'tools/band.js': 'sha256-8YokX6kOiI7UGHYoK62cQ0DppZnzFPUcSui+4X0N+9o=',
  'tools/fretboard.js': 'sha256-2h/socrThBDP1y3DwBK3YiHD9iZdDMkL4/XkLOAGD1U=',
  'tools/metronome.js': 'sha256-UJkp2L+uc0/kMktbsebs11F2VizS6eC1igBcWHgoqnE=',
  'tools/progressions.js': 'sha256-LKWWW3/G1oMyc4E/7oE2w0i8AjUL4A5A9DjLzP0+cqM=',
  'tools/sound.js': 'sha256-E/nUTnaAfJ2cqnb+VIBCi1gMSD6g1D5wsrefNd1aeoo=',
  'tools/tab.js': 'sha256-7UopxcUKf1q+bgMwt0xrYpblR+KHxqLIgwLYtKFx7q0=',
  'tools/timer.js': 'sha256-sT8Yr/G814dIZkcF3lisZVRK6W/CD23ecneTariuD0Q=',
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
