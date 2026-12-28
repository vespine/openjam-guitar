import test from 'node:test';
import assert from 'node:assert/strict';
import { chordTab, scaleTab } from './tab.js';
import { boxNotes } from '../theory/boxes.js';

test('A minor pentatonic Box 1 as tab, high e on top', () => {
  assert.equal(scaleTab(boxNotes(1, 'A', 'minor')), [
    'e|-------------------------------5--8--|',
    'B|-------------------------5--8--------|',
    'G|-------------------5--7--------------|',
    'D|-------------5--7--------------------|',
    'A|-------5--7--------------------------|',
    'E|-5--8--------------------------------|',
  ].join('\n'));
});

test('two-digit frets and bends keep every line the same length', () => {
  const lines = scaleTab([[3, '7b9'], [4, 12], [5, 5]]).split('\n');
  assert.equal(new Set(lines.map((line) => line.length)).size, 1);
  assert.equal(lines[2], 'G|-7b9---------|');
  assert.equal(lines[1], 'B|------12-----|');
});

test('chords as tab, with names above', () => {
  assert.equal(chordTab([['E', [0, 2, 2, 1, 0, 0]], ['C♯m', ['x', 4, 6, 6, 5, 4]], ['D', ['x', 'x', 10, 12, 13, 12]]]), [
    '   E  C♯m  D',
    'e|-0--4----12--|',
    'B|-0--5----13--|',
    'G|-1--6----12--|',
    'D|-2--6----10--|',
    'A|-2--4----x---|',
    'E|-0--x----x---|',
  ].join('\n'));
});
