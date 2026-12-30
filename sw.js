// Saves the whole app on the first visit, then serves it from this device.

// The block below is written by `node scripts/update-sw.js`. Don't edit it by hand.
// <generated>
const VERSION = 'b3063336cbef';
const FILES = {
  'app/app.css': 'sha256-QcsgoGUmMLkDlBEnShOEYhOgwE8gSMWs2rDUvn5A9AA=',
  'app/awake.js': 'sha256-v8MHJtX9Y2rM1ZaaP1BLQ6AT0BlB0a9K0j8RVNrRObs=',
  'app/backup.js': 'sha256-y4zKfbUTc1bLgsEHdaEsoveFvFXSGr2VOhKq9EqY+rA=',
  'app/band-box.js': 'sha256-pbNDKdZCOTBHp6qHKHOQyEdJ/B6+JoA+y5AAuLf26k8=',
  'app/choices.js': 'sha256-CRHdYQ618ID5FBhZfg5ph/9jbM8pS/4P2uDKkxjJH6U=',
  'app/chord-name.js': 'sha256-bJLYtyUOyCgqPYsuyaRXym8k5W27mMd88q4HEApEZDE=',
  'app/dates.js': 'sha256-IwP+UL7afedFoXNyhMzgFeUhyZb9cd73uGGKstEGlpM=',
  'app/dom.js': 'sha256-EQjd58vYQzMdofHD2gFBPX95zLb4AsBkFLN0D6SW4dI=',
  'app/follow.js': 'sha256-XsvN5IR2TA+4lxPFXzQhcgJsYuR9CQvQ1uCH/nLRMHQ=',
  'app/lesson-box.js': 'sha256-el2414RE0AfeAbpgwFv3Xop5UO4Tz+GZfteVUiQ7OH0=',
  'app/lesson-parts.js': 'sha256-F9Zp1wdT4YftCYmaqkuHWEAO2iHsWBj/lLCA8wl2tPE=',
  'app/lessons.js': 'sha256-gwsH5pFc8W604eERwX7SrGHekhyk4KPCfi0wljkCN8k=',
  'app/log-form.js': 'sha256-uxlz4rXvoi2gKg0b8hhtY7gniE2WZ13+lbEh9XiNwsY=',
  'app/main.js': 'sha256-nZNWwdGT5ejMV4Jk2oPCedj1v3EfZo6/+2lOV/Gj/+w=',
  'app/neck-parts.js': 'sha256-s+JLZHyf6Sj24SKvepXtPgHJFTmSfiXtPGkXH5TmecM=',
  'app/path.js': 'sha256-doKFK8Utz7Hrn0y1JiebxLwHPEsmTI/q8fkoz0Cs9jw=',
  'app/practice.js': 'sha256-q3Zi0BV0Woc4Sr7NRmvmXSfPQy1A0FQH3myPCQAPR9E=',
  'app/progress-parts.js': 'sha256-mXTo0Hh7ost/9/mdVmQiZvp96sXmPpxlRwpPGzw8Q8M=',
  'app/progress.js': 'sha256-6GwVN+ih0YYz1Ikw1JHV7DOW5i7keDFQG/bkJouhDfg=',
  'app/progression-box.js': 'sha256-kc4QHgc9LnG/vomDxc44suzApV13baSJ1dCJyFmTlG0=',
  'app/router.js': 'sha256-MPMwH6ZwU8wnICKp/alY5JHoqryTb7WEXof+1dNcKw4=',
  'app/session-text.js': 'sha256-SCiX+hk9acNu+CqKFAZnRGg8Q64Nk2Z9q14OtGzuiZs=',
  'app/steps.js': 'sha256-GhdXekD/LJxW/bQAbSdI2ODW3FDZJARv+xHBeHVAFCY=',
  'app/storage.js': 'sha256-RE5eurnACOg7wueHtD7m2CxE3SxAs2pRCBT4Z0dMMkk=',
  'app/themes.css': 'sha256-5R3eE9Kdk83nK6waYflpeU12QF/Kcc6csSkEyX32KzU=',
  'app/turns.js': 'sha256-5GPO9CZF4yWJxHS18liZMahWaQUAgKj9fxUIZo6t/wI=',
  'app/updates.js': 'sha256-ZyxTHGBvzN1Dp0UDTj8j7+igKU+eITyaSbqUQ5CXPbs=',
  'app/views/jam.js': 'sha256-HKQaaUT8CJwr68g2+jJqVbQ5j72UEvKJig0t/aUa8Ac=',
  'app/views/library.js': 'sha256-ii8p/x3zCsjdCA/L7XyK2g4h9chwu72DpjV8jwwEXXw=',
  'app/views/log.js': 'sha256-WO8n8qoG+SsQH623jjs42tJ3UH08EeT8jsvCK5N3uUA=',
  'app/views/notes.js': 'sha256-6lojkJizD2TOKliFyWtJvcv42QVh9WAJnfm70xGPZt8=',
  'app/views/today.js': 'sha256-B+VlRe07UB8tZhAzo2hfZF2V4WrSjZXuxkSHRpXUSY0=',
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
  'index.html': 'sha256-rybUaoE21MYlz8qKdEgsMZamhfA32OSx7PiwPlBi92g=',
  'manifest.webmanifest': 'sha256-d5rkEV7YFmAHl3b6kg4wGPpJTqhEcTc15lFK0nwOUNY=',
  'modules/index.json': 'sha256-aG2Y3RZ9RhH72V+qfsid6shWCAxqMDp7FEpwEfVg/dk=',
  'modules/jam/lessons/jam-a-1.json': 'sha256-eSTOhikL42eOlFWd3vNUe0riLQ3EX3jn5AM3wSmFsB0=',
  'modules/jam/lessons/jam-a-2.json': 'sha256-0u6fs/03mejiTFqX5esFXgqpCPyJNT59ubm9ULpLZJs=',
  'modules/jam/lessons/jam-a-3.json': 'sha256-fddKwgpytmKSIACkODAX2SBUV9RXS0B+vRQtxAFpjWQ=',
  'modules/jam/lessons/jam-a-4.json': 'sha256-70APPtxFPwPHfNabrCxVLwMExjp+BzaBNolBagE2bv4=',
  'modules/jam/lessons/jam-am-1.json': 'sha256-lBp9CwgIR3lOGtISDB3JjKzNCBLYhbPzsXxnEjhIv2g=',
  'modules/jam/lessons/jam-am-2.json': 'sha256-LHT2T3M4JrngBj412/sBdMZFzIhdVqte7aesthpiNQc=',
  'modules/jam/lessons/jam-am-3.json': 'sha256-dpV5tGPbRban870U/In7lgmDpVvf18uKjCC6s0YL7PQ=',
  'modules/jam/lessons/jam-am-4.json': 'sha256-SXM5Tu8LOqurtht2fPZgw5N8DffhxlRy3LnWMQkr33U=',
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
  'modules/jam/lessons/jam-dm-1.json': 'sha256-0cRiV1asqLqP8S/4Eg4nO8X1F6r4xQd4xBknUI4n9JM=',
  'modules/jam/lessons/jam-dm-2.json': 'sha256-2gdKY0l6P23gJkY8v/vlgHNiVBd5sQyoJTJZSC9p2Ks=',
  'modules/jam/lessons/jam-dm-3.json': 'sha256-KV+qdN2uKE0EoSHUOmJpwy6MJMjmFM32ici7iFyVVXQ=',
  'modules/jam/lessons/jam-dm-4.json': 'sha256-rqI8W7BbPc7YFaHhVdmVOhS9nk5KH8i7xso1EQuE3Ew=',
  'modules/jam/lessons/jam-e-1.json': 'sha256-dyWR6VdOUjsC4q7h1i4UjAGtxiWn4gzEqCRd3hjaEOA=',
  'modules/jam/lessons/jam-e-2.json': 'sha256-GIUuulJWhebliIwPtKB9v5ZfvhBFfgv5fphC7rzMzsE=',
  'modules/jam/lessons/jam-e-3.json': 'sha256-lEDekySyugypqHhWnpVpiNLY+MreRylM3yFmQpIb7rw=',
  'modules/jam/lessons/jam-e-4.json': 'sha256-3sQkdhN607lkx+VHIATdnPEaF2q4G89B/4hVF/cCy0w=',
  'modules/jam/lessons/jam-em-1.json': 'sha256-EGJ0TN0Ib7FsnTPZ/xMYOOem5JfTRb/i/KYGrVGHBAE=',
  'modules/jam/lessons/jam-em-2.json': 'sha256-An9CuUviESFI1JpbaDCg32tY82qRQO2V8KmKasE7GvA=',
  'modules/jam/lessons/jam-em-3.json': 'sha256-ckXuJze89qytV6SFA4goZmW9LoqayDe7L+ZJkn0LoiI=',
  'modules/jam/lessons/jam-em-4.json': 'sha256-WXfGifoPsWOupoOodHEjCIuF4bAc62PuLZ7cf/GU/rc=',
  'modules/jam/lessons/jam-f-1.json': 'sha256-/W8ikYkT0Ts8zEwWdG458Y0DifFlQouietMGwPDZ2Pc=',
  'modules/jam/lessons/jam-f-2.json': 'sha256-jcbwSSZBrhqtN5sJ1IHJ8rQabiM7K5zSqdSw96mPGQo=',
  'modules/jam/lessons/jam-f-3.json': 'sha256-6CO6iuFEB1gEOjczqsv+BB2ZjHq1maa8p+JTP4SywnM=',
  'modules/jam/lessons/jam-f-4.json': 'sha256-DJC+USwhRjGLoCBGJY+PAJPS4XtkVsRYkXqGqOhIuIQ=',
  'modules/jam/lessons/jam-g-1.json': 'sha256-PBRa/X8T0S9rNRQ+CRfGKNrn32JGNXzu2FlUQ0rxn84=',
  'modules/jam/lessons/jam-g-2.json': 'sha256-vvIUby1VPcKJZBL3L+aDQdLRCb/DZ8quXT28gwvXorQ=',
  'modules/jam/lessons/jam-g-3.json': 'sha256-XcwhPX5EhEQlEd0PXvb/xNVo60iyGXXLK+hSLiks/4w=',
  'modules/jam/lessons/jam-g-4.json': 'sha256-ij5zqqy97iW216QZfd985UpRHDhw/zDvEkWEbSm2nTc=',
  'modules/jam/module.json': 'sha256-BF8scbtVCFj4s7h1AdSOlaZql2QSQXlEmx1jWJH9JG8=',
  'theory/boxes.js': 'sha256-JlHRhKdGiq5LIcgeCCZXDa3AbXocfvjwnqx/uxHDc9A=',
  'theory/caged.js': 'sha256-JgixVv3nJ56NMIAMOXXE2HYy7t7C5QOC1835RnQ/7NU=',
  'theory/keys.js': 'sha256-nx0hWcrkVFBCHd0NL5rYoZp0i0sV28yx3/4s5FGWATE=',
  'theory/notes.js': 'sha256-vXiROrivgbv08dpd9/yRL7RkOE+o9YR7ERXjFXzKRN4=',
  'tools/arranger.js': 'sha256-WcxjsRdJUW2YbWBmgu44meyuOrvYaeiUeNGwwTXsYSo=',
  'tools/band-settings.js': 'sha256-X0yjPlAA29Nxf0L4H7uI9FiCfxfI06GGn/d07qhedg4=',
  'tools/band.js': 'sha256-nvN0skaDyqGuSPiqXEicFU8yg/8wOPBai/oFf0CmP3Y=',
  'tools/fretboard.js': 'sha256-RI/jTwLYuHn3HnIGc7xe9a9slPElnuxrwdicJ1CRLVE=',
  'tools/metronome.js': 'sha256-GdzUa4TohouKmlj/qSJvQlKXQYSy2WQGNxfwB+mmffE=',
  'tools/progressions.js': 'sha256-Nd3L0FU8iH/hpCvQH/aTY+au1fqR8fPHVbOpRYMPg4I=',
  'tools/sound.js': 'sha256-E/nUTnaAfJ2cqnb+VIBCi1gMSD6g1D5wsrefNd1aeoo=',
  'tools/tab.js': 'sha256-7UopxcUKf1q+bgMwt0xrYpblR+KHxqLIgwLYtKFx7q0=',
  'tools/timer.js': 'sha256-Lilqc6TRKSS+n9QFJgTNEAuKprCrOJT3greVFIJDXzc=',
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
