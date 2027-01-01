// Saves the whole app on the first visit, then serves it from this device.

// The block below is written by `node scripts/update-sw.js`. Don't edit it by hand.
// <generated>
const VERSION = 'b1b9571e11e1';
const FILES = {
  'app/app.css': 'sha256-VTRmPrkekcSbcB6ft349GycvtlZm2LJOhD18Ary1i4Y=',
  'app/awake.js': 'sha256-v8MHJtX9Y2rM1ZaaP1BLQ6AT0BlB0a9K0j8RVNrRObs=',
  'app/backup.js': 'sha256-y4zKfbUTc1bLgsEHdaEsoveFvFXSGr2VOhKq9EqY+rA=',
  'app/band-box.js': 'sha256-pbNDKdZCOTBHp6qHKHOQyEdJ/B6+JoA+y5AAuLf26k8=',
  'app/choices.js': 'sha256-CRHdYQ618ID5FBhZfg5ph/9jbM8pS/4P2uDKkxjJH6U=',
  'app/chord-name.js': 'sha256-bJLYtyUOyCgqPYsuyaRXym8k5W27mMd88q4HEApEZDE=',
  'app/dates.js': 'sha256-IwP+UL7afedFoXNyhMzgFeUhyZb9cd73uGGKstEGlpM=',
  'app/dom.js': 'sha256-EQjd58vYQzMdofHD2gFBPX95zLb4AsBkFLN0D6SW4dI=',
  'app/follow.js': 'sha256-XsvN5IR2TA+4lxPFXzQhcgJsYuR9CQvQ1uCH/nLRMHQ=',
  'app/lesson-box.js': 'sha256-el2414RE0AfeAbpgwFv3Xop5UO4Tz+GZfteVUiQ7OH0=',
  'app/lesson-parts.js': 'sha256-x7UDZF+k9cT+cXMPRAoYQDOUqaFBbSaUc7p3FO/noyM=',
  'app/lessons.js': 'sha256-qPPeH/rc6tvRGRIh9vdK0SMatvRoMyNJwExtbA6CJTk=',
  'app/log-form.js': 'sha256-uxlz4rXvoi2gKg0b8hhtY7gniE2WZ13+lbEh9XiNwsY=',
  'app/main.js': 'sha256-nZNWwdGT5ejMV4Jk2oPCedj1v3EfZo6/+2lOV/Gj/+w=',
  'app/neck-parts.js': 'sha256-s+JLZHyf6Sj24SKvepXtPgHJFTmSfiXtPGkXH5TmecM=',
  'app/path.js': 'sha256-Bp7kMSn+XwbIIH/Q5xT2kwMqvAfCRW5GRcUqLJ6zgKQ=',
  'app/practice.js': 'sha256-q3Zi0BV0Woc4Sr7NRmvmXSfPQy1A0FQH3myPCQAPR9E=',
  'app/progress-parts.js': 'sha256-mXTo0Hh7ost/9/mdVmQiZvp96sXmPpxlRwpPGzw8Q8M=',
  'app/progress.js': 'sha256-6GwVN+ih0YYz1Ikw1JHV7DOW5i7keDFQG/bkJouhDfg=',
  'app/progression-box.js': 'sha256-kc4QHgc9LnG/vomDxc44suzApV13baSJ1dCJyFmTlG0=',
  'app/router.js': 'sha256-MPMwH6ZwU8wnICKp/alY5JHoqryTb7WEXof+1dNcKw4=',
  'app/session-text.js': 'sha256-SCiX+hk9acNu+CqKFAZnRGg8Q64Nk2Z9q14OtGzuiZs=',
  'app/steps.js': 'sha256-U/+jLdpuopPx1ZFeQIEvATaM/l3Bn6BDqn7E/IT6WPU=',
  'app/storage.js': 'sha256-RE5eurnACOg7wueHtD7m2CxE3SxAs2pRCBT4Z0dMMkk=',
  'app/themes.css': 'sha256-5R3eE9Kdk83nK6waYflpeU12QF/Kcc6csSkEyX32KzU=',
  'app/turns.js': 'sha256-5GPO9CZF4yWJxHS18liZMahWaQUAgKj9fxUIZo6t/wI=',
  'app/updates.js': 'sha256-ZyxTHGBvzN1Dp0UDTj8j7+igKU+eITyaSbqUQ5CXPbs=',
  'app/views/jam.js': 'sha256-HKQaaUT8CJwr68g2+jJqVbQ5j72UEvKJig0t/aUa8Ac=',
  'app/views/library.js': 'sha256-ii8p/x3zCsjdCA/L7XyK2g4h9chwu72DpjV8jwwEXXw=',
  'app/views/log.js': 'sha256-WO8n8qoG+SsQH623jjs42tJ3UH08EeT8jsvCK5N3uUA=',
  'app/views/notes.js': 'sha256-6lojkJizD2TOKliFyWtJvcv42QVh9WAJnfm70xGPZt8=',
  'app/views/today.js': 'sha256-8cIA4w4TgwzHrWyYABlwTLnCrGF0OpXlUvb6/QKvFD0=',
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
  'modules/index.json': 'sha256-rVT9Nf9OSevQZoYRR1G4fwypdwsym9uV2DHUN/Gq6+I=',
  'modules/jam/lessons/jam-a-1.json': 'sha256-93CM5Yl7UHPqkvcAa9gIQL1DasQnl3mvuK7AWk9uX2g=',
  'modules/jam/lessons/jam-a-2.json': 'sha256-cznEZpYfziXCHj4Xris27GEUpznY7mrnRDEibtgxq5A=',
  'modules/jam/lessons/jam-a-3.json': 'sha256-0LaE9SHNlNbJAY+18XCZ+lxd7Ylv1XUozUhR+UwoyuE=',
  'modules/jam/lessons/jam-a-4.json': 'sha256-cPpQdrmiu4cCFccjQUNTXaQ29BZ4eg5sWNixwBRtnjs=',
  'modules/jam/lessons/jam-am-1.json': 'sha256-CYvBY3TP/VWL59UBccfGW1OsT7+88fL8sS5oepiJB2Y=',
  'modules/jam/lessons/jam-am-2.json': 'sha256-xJxfdZ23W1frCW3APTrrnIo5TKXJqi0qhEbjQPilfUk=',
  'modules/jam/lessons/jam-am-3.json': 'sha256-aNjPh6nfG2htixDrBhbhi4RNcBTa4ecTA88A5HcMCkk=',
  'modules/jam/lessons/jam-am-4.json': 'sha256-YQt0ejCnpxBvOepRIk6z7487YDvXtmUw4zDprS0fvJw=',
  'modules/jam/lessons/jam-bb-1.json': 'sha256-si9u8MzrhIjSjXqzNGxvCj3DOXD7AVVABLc4cFr8i6o=',
  'modules/jam/lessons/jam-bb-2.json': 'sha256-c+nYfL5FIkYZU7VVUJrXfQkZkZ+Qbgr6vrxuRbYY8Z4=',
  'modules/jam/lessons/jam-bb-3.json': 'sha256-Rzna6h1ZpPa57hnG9zbaELEp1O2FlyQGEPmMoBFqWg8=',
  'modules/jam/lessons/jam-bb-4.json': 'sha256-TJJDEk7x9k8KR0LP1ovNXDa9BNhJUjq+RBwufFB2ytE=',
  'modules/jam/lessons/jam-c-1.json': 'sha256-FiUcO89JOXbHmPS5UX9QWQ+3HFp7n8HmrXaQiYu1FeA=',
  'modules/jam/lessons/jam-c-2.json': 'sha256-mqPrAF7ehvQ45+AqxaT/SGgtH9JJCuEk0RdMSRgv3pM=',
  'modules/jam/lessons/jam-c-3.json': 'sha256-/D8C6SeF+3IqmEaT2AMZdcBR4WSggUOW3dduOECiUMo=',
  'modules/jam/lessons/jam-c-4.json': 'sha256-2Abp52XXCDRUMez0jK/BxQA6ZhXPwfm1Hd/AGizcyng=',
  'modules/jam/lessons/jam-d-1.json': 'sha256-wXuWQnAfhlgAazH5Ttpef7jSlvd8UyeAdeMHOBCoFi4=',
  'modules/jam/lessons/jam-d-2.json': 'sha256-dE5FRT5FVpeKDHkmj3e93hTQUkkeupvlAlueUMVLirg=',
  'modules/jam/lessons/jam-d-3.json': 'sha256-MEIuBqCYNprretjUa6YmUZyraEQSuETJS1q7PZWCl9c=',
  'modules/jam/lessons/jam-d-4.json': 'sha256-U3B06jsRt/sM+dg4li9jZLdJiyLkdpwsP3OLDcNRShg=',
  'modules/jam/lessons/jam-dm-1.json': 'sha256-zHliHqXoGUeD+R6HB49HFsgfGsBuDlu+VGCCL0u16cI=',
  'modules/jam/lessons/jam-dm-2.json': 'sha256-1V0c5Uo0yDbrxqzJ/vLip6Psze4rihh5SpzoKWAE1Pg=',
  'modules/jam/lessons/jam-dm-3.json': 'sha256-IKyfwEIFzl7wH7WRxJToOLSQlR1XfxDk4j12W2nsVgU=',
  'modules/jam/lessons/jam-dm-4.json': 'sha256-j81s0nTp88dwRtrks9wzpyEFFc34vroKs4YkgfUsmKc=',
  'modules/jam/lessons/jam-e-1.json': 'sha256-dyWR6VdOUjsC4q7h1i4UjAGtxiWn4gzEqCRd3hjaEOA=',
  'modules/jam/lessons/jam-e-2.json': 'sha256-TTCM9WZfYaFFiWu1BJXFnnycJLtn21v3O2pJaSRH4lM=',
  'modules/jam/lessons/jam-e-3.json': 'sha256-lEDekySyugypqHhWnpVpiNLY+MreRylM3yFmQpIb7rw=',
  'modules/jam/lessons/jam-e-4.json': 'sha256-e3e3WuvS5MaRRx9p1QJDEBsQ78Wx+qmBnxlbcFlCHy8=',
  'modules/jam/lessons/jam-em-1.json': 'sha256-jp90A3NOSPrNe9p6ZVy9YrCNZZp91W3hCeqg2om3+ig=',
  'modules/jam/lessons/jam-em-2.json': 'sha256-C4Q/lCmkWQ/xWhVM0T4oA6/x5HBkO+rIV79aVJ0+pFY=',
  'modules/jam/lessons/jam-em-3.json': 'sha256-RaA4zAU1iGb94ORNaBGA+3PK4IztLKPGJ1Ya3V9JqO4=',
  'modules/jam/lessons/jam-em-4.json': 'sha256-jO3wtngM+Lac/njjUyFwX2MItGK0BJk2cjabkh4XAZM=',
  'modules/jam/lessons/jam-f-1.json': 'sha256-5vWXyDhdwOFVhP1Et30ZL8EF2WlieNghqvomRzhdTus=',
  'modules/jam/lessons/jam-f-2.json': 'sha256-89jQ1EJC/hfLJzdyGhHZMw/t5R4M5yNG7HuJqnLDPfg=',
  'modules/jam/lessons/jam-f-3.json': 'sha256-uxQdpjGRdn1SEPylj/6MpMrCasmxbbxRAjS3Y9GxFsE=',
  'modules/jam/lessons/jam-f-4.json': 'sha256-dQEGAXxiuTBAhrLI1sq9EfaiG82PGL1wx0JD3trS8mo=',
  'modules/jam/lessons/jam-g-1.json': 'sha256-PBW+TFaeqRxJx8I5DiQgKK2RmQpCD+r1MkRSJBRmCxo=',
  'modules/jam/lessons/jam-g-2.json': 'sha256-LmqksZkk7MqR1ONi3+06UMDS8rAO/t2aptpt83Ky1XM=',
  'modules/jam/lessons/jam-g-3.json': 'sha256-rJCs376TlNHqWO7PHO5QmsFwzRdmbAq6GJjX6Y+G5ZY=',
  'modules/jam/lessons/jam-g-4.json': 'sha256-NuLz8qD7SRax0QvkTmUgpC+cVX25KFiuZWAwRMrsYhA=',
  'modules/jam/module.json': 'sha256-BF8scbtVCFj4s7h1AdSOlaZql2QSQXlEmx1jWJH9JG8=',
  'modules/neck/lessons/neck-c-1.json': 'sha256-GnolW//Xw96Unvyfw7XPoUpF8wjJ3vLrj9JVnDUKOv4=',
  'modules/neck/lessons/neck-c-2.json': 'sha256-mMOoaayyVHh/GIQBd96v5gkn87LdgUZcfx5uPLlZ/AQ=',
  'modules/neck/lessons/neck-c-3.json': 'sha256-iIpnbdw66Rt3SW6IuHPYNEGD4Zwb2XeoUflIvRmCOnM=',
  'modules/neck/lessons/neck-c-4.json': 'sha256-eYhc5RnuFqbkzuG2HG93PHqZiUsEuudm//gcD+eKJ2s=',
  'modules/neck/module.json': 'sha256-taIeNZ9gn4aQhFqKNh1n2kUSdPF3LB4eQUHYJHbtnuw=',
  'theory/boxes.js': 'sha256-JlHRhKdGiq5LIcgeCCZXDa3AbXocfvjwnqx/uxHDc9A=',
  'theory/caged.js': 'sha256-PV+gl5fRVZFj7mN55fqyZr59tal45lIZWAhYsjGgpfA=',
  'theory/keys.js': 'sha256-nx0hWcrkVFBCHd0NL5rYoZp0i0sV28yx3/4s5FGWATE=',
  'theory/notes.js': 'sha256-vXiROrivgbv08dpd9/yRL7RkOE+o9YR7ERXjFXzKRN4=',
  'tools/arranger.js': 'sha256-WcxjsRdJUW2YbWBmgu44meyuOrvYaeiUeNGwwTXsYSo=',
  'tools/band-settings.js': 'sha256-X0yjPlAA29Nxf0L4H7uI9FiCfxfI06GGn/d07qhedg4=',
  'tools/band.js': 'sha256-nvN0skaDyqGuSPiqXEicFU8yg/8wOPBai/oFf0CmP3Y=',
  'tools/fretboard.js': 'sha256-bqFKUZ60UcL7PxG+2P6QOIvsHXmhONstdC34WRA9F14=',
  'tools/metronome.js': 'sha256-GdzUa4TohouKmlj/qSJvQlKXQYSy2WQGNxfwB+mmffE=',
  'tools/progressions.js': 'sha256-Nd3L0FU8iH/hpCvQH/aTY+au1fqR8fPHVbOpRYMPg4I=',
  'tools/sound.js': 'sha256-E/nUTnaAfJ2cqnb+VIBCi1gMSD6g1D5wsrefNd1aeoo=',
  'tools/tab.js': 'sha256-497svpX0qKUtprHTAwB0+NoqzNVel2e13SKI3inqQNg=',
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
