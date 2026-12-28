import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const SCOPE = 'https://example.test/openjam-guitar/';

// Runs the real sw.js and returns the saved address it answers with, or null if it stays out.
async function answer(path, method = 'GET') {
  const handlers = {};
  const cache = { match: async (url) => url };
  vm.runInNewContext(readFileSync(join(import.meta.dirname, '../sw.js'), 'utf8'), {
    URL,
    caches: { open: async () => cache },
    self: { registration: { scope: SCOPE }, addEventListener: (type, fn) => { handlers[type] = fn; } },
  });
  let response = null;
  handlers.fetch({ request: { method, url: new URL(path, SCOPE).href }, respondWith: (r) => { response = r; } });
  return response;
}

test('the app opens offline from any of its addresses', async () => {
  for (const path of ['./', '#today', 'index.html#log', '?source=x#neck']) {
    assert.equal(await answer(path), `${SCOPE}index.html`, path);
  }
});

test('app files are served from the saved copy', async () => {
  assert.equal(await answer('app/main.js'), `${SCOPE}app/main.js`);
});

test('anything that is not an app file is left to the network', async () => {
  for (const path of ['docs/plan.md', '/other-project/index.html', 'https://elsewhere.test/index.html']) {
    assert.equal(await answer(path), null, path);
  }
  assert.equal(await answer('index.html', 'POST'), null);
});

test('installing asks for every file with its fingerprint, past any cache, and saves it under its own name', async () => {
  const saved = [];
  let installed;
  const handlers = {};
  vm.runInNewContext(readFileSync(join(import.meta.dirname, '../sw.js'), 'utf8'), {
    URL,
    fetch: async (address, options) => ({ ok: true, address, options }),
    caches: { open: async () => ({ put: async (name, response) => { saved.push([name, response]); } }) },
    self: { registration: { scope: SCOPE }, addEventListener: (type, fn) => { handlers[type] = fn; } },
  });
  handlers.install({ waitUntil: (promise) => { installed = promise; } });
  await installed;
  const [, response] = saved.find(([name]) => name === 'app/main.js');
  assert.match(response.address, /^app\/main\.js\?v=[0-9a-f]{12}$/);
  assert.equal(response.options.cache, 'reload');
  assert.match(response.options.integrity, /^sha256-.{44}$/);
});
