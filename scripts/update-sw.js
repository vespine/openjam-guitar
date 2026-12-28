// Lists every app file in sw.js, with a version that changes when any of them does.
// Run it after changing the app: node scripts/update-sw.js

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const TOP_FILES = ['index.html', 'manifest.webmanifest'];
const FOLDERS = ['app', 'fonts', 'icons', 'modules', 'theory', 'tools'];
const TYPES = /\.(js|css|json|png|svg|woff2)$/;

export function appFiles(root) {
  const files = TOP_FILES.filter((file) => existsSync(join(root, file)));
  for (const folder of FOLDERS) {
    if (!existsSync(join(root, folder))) continue;
    for (const name of readdirSync(join(root, folder), { recursive: true })) {
      if (TYPES.test(name) && !name.endsWith('.test.js')) {
        files.push(`${folder}/${name.replaceAll('\\', '/')}`);
      }
    }
  }
  return files.sort();
}

export function contentVersion(root) {
  const hash = createHash('sha256');
  for (const file of appFiles(root)) {
    // Ignore Windows line endings, so the version is the same on every computer.
    const content = readFileSync(join(root, file), 'latin1').replaceAll('\r\n', '\n');
    hash.update(`${file}\0${content.length}\0`).update(content, 'latin1');
  }
  return hash.digest('hex').slice(0, 12);
}

export function updateSource(source, root) {
  const files = appFiles(root).map((file) => `  '${file}',\n`).join('');
  const block = `const VERSION = '${contentVersion(root)}';\nconst FILES = [\n${files}];\n`;
  return source.replace(/(\/\/ <generated>\n)[^]*(\/\/ <\/generated>)/, (_, start, end) => start + block + end);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(import.meta.dirname, '..');
  const path = join(root, 'sw.js');
  writeFileSync(path, updateSource(readFileSync(path, 'utf8'), root));
  console.log(`sw.js lists ${appFiles(root).length} files.`);
}
