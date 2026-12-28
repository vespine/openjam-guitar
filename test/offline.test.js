import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { appFiles, contentVersion, fingerprint, updateSource } from '../scripts/update-sw.js';

const root = join(import.meta.dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');

function tempApp(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'openjam-'));
  t.after(() => rmSync(dir, { recursive: true }));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

test('sw.js is up to date (if this fails, run: node scripts/update-sw.js)', () => {
  assert.equal(read('sw.js'), updateSource(read('sw.js'), root));
});

test('app files are listed; tests and docs are not', (t) => {
  const dir = tempApp(t, {
    'index.html': '', 'manifest.webmanifest': '', 'app/views/log.js': '', 'app/app.css': '',
    'theory/notes.js': '', 'theory/notes.test.js': '', 'modules/jam/module.json': '',
    'fonts/OFL.txt': '', 'fonts/a.woff2': '', 'docs/plan.md': '', 'app/.DS_Store': '',
  });
  assert.deepEqual(appFiles(dir), [
    'app/app.css', 'app/views/log.js', 'fonts/a.woff2', 'index.html',
    'manifest.webmanifest', 'modules/jam/module.json', 'theory/notes.js',
  ]);
});

test('editing a file changes the version', (t) => {
  const before = contentVersion(tempApp(t, { 'index.html': 'one' }));
  const after = contentVersion(tempApp(t, { 'index.html': 'two' }));
  assert.notEqual(before, after);
});

test('Windows line endings do not change the version', (t) => {
  const unix = contentVersion(tempApp(t, { 'index.html': 'a\nb' }));
  const windows = contentVersion(tempApp(t, { 'index.html': 'a\r\nb' }));
  assert.equal(unix, windows);
});

test('fingerprints match the bytes that are served, images included', () => {
  for (const file of ['app/main.js', 'icons/icon-192.png', 'fonts/barlow-400.woff2']) {
    const sha = createHash('sha256').update(readFileSync(join(root, file))).digest('base64');
    assert.equal(fingerprint(root, file), `sha256-${sha}`, file);
  }
});

test('every file the app refers to is saved for offline use', () => {
  const files = appFiles(root);
  const refs = {
    'index.html': [...read('index.html').matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]),
    'app/app.css': [...read('app/app.css').matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]),
    'manifest.webmanifest': JSON.parse(read('manifest.webmanifest')).icons.map((i) => i.src),
  };
  for (const file of files.filter((f) => f.endsWith('.js'))) {
    refs[file] = [...read(file).matchAll(/(?:from|import)\s*\(?'([^']+)'/g)].map((m) => m[1]);
  }
  for (const [file, list] of Object.entries(refs)) {
    for (const ref of list) {
      const target = posix.join(posix.dirname(file), ref);
      assert.ok(files.includes(target), `${file} refers to ${ref}, which is not saved offline`);
    }
  }
});

test('the app never points at another website', () => {
  for (const file of appFiles(root).filter((f) => /\.(html|css|js|webmanifest)$/.test(f))) {
    const urls = (read(file).match(/(?:https?:)?\/\/[\w-]+\.[\w.-]+/g) ?? [])
      .filter((u) => !u.endsWith('www.w3.org'));
    assert.deepEqual(urls, [], file);
  }
});
