import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { appFiles } from '../scripts/update-sw.js';

const root = join(import.meta.dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(|:\s*(?:black|white)\b/gi;

// { 'stage': { '--bg': '#121417', ... }, ... }
const themes = Object.fromEntries(
  [...read('app/themes.css').matchAll(/\[data-theme="([\w-]+)"\]\s*\{([^}]*)\}/g)].map(([, name, body]) => [
    name, Object.fromEntries([...body.matchAll(/([\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [key, value])),
  ]),
);

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// Minimum contrast from WCAG AA: 4.5 for text, 3 for shapes.
const PAIRS = [
  ['--text', '--bg', 4.5], ['--text', '--panel', 4.5],
  ['--text-muted', '--bg', 4.5], ['--text-muted', '--panel', 4.5],
  ['--on-primary', '--primary', 4.5],
  ['--on-root-note', '--root-note', 4.5], ['--on-chord-note', '--chord-note', 4.5],
  ['--focus', '--bg', 3], ['--focus', '--panel', 3], ['--strings', '--fretboard', 3],
  ['--root-note', '--panel', 4.5], ['--chord-note', '--panel', 4.5],
  ['--root-note', '--fretboard', 3], ['--chord-note', '--fretboard', 3],
];

test('contrast is measured correctly', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#777777', '#ffffff').toFixed(2), '4.48');
});

test('every theme sets the same list of colours, as #rrggbb', () => {
  assert.ok(themes.stage, 'the default theme, Stage, is missing');
  for (const [name, colours] of Object.entries(themes)) {
    assert.deepEqual(Object.keys(colours).sort(), Object.keys(themes.stage).sort(), name);
    assert.match(colours['color-scheme'], /^(dark|light)$/, name);
    for (const [key, value] of Object.entries(colours)) {
      if (key.startsWith('--')) assert.match(value, /^#[0-9a-f]{6}$/, `${name} ${key}`);
    }
  }
});

test('every theme is readable', () => {
  assert.ok(themes.stage);
  for (const [name, colours] of Object.entries(themes)) {
    for (const [front, back, least] of PAIRS) {
      const ratio = contrast(colours[front], colours[back]);
      assert.ok(ratio >= least, `${name}: ${front} on ${back} is ${ratio.toFixed(1)}, needs ${least}`);
    }
  }
});

test('colours are only set in themes.css', () => {
  for (const file of appFiles(root).filter((f) => /\.(css|js)$/.test(f) && f !== 'app/themes.css')) {
    assert.deepEqual(read(file).match(COLOUR) ?? [], [], file);
  }
});

test('the stylesheet only uses colours the themes define', () => {
  const css = read('app/app.css');
  const own = [...css.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]);
  for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) {
    assert.ok(own.includes(name) || themes.stage?.[name], `${name} is not defined`);
  }
});

test('the browser bar and splash screen match the default theme', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  const bg = themes.stage?.['--bg'];
  assert.equal(manifest.background_color, bg);
  assert.equal(manifest.theme_color, bg);
  assert.equal(read('index.html').match(/name="theme-color" content="([^"]+)"/)[1], bg);
});
