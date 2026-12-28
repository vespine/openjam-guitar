import test from 'node:test';
import assert from 'node:assert/strict';
import { boxNotes, boxShape, boxWindows } from './boxes.js';
import { keyName } from './keys.js';
import { pitchAt, pitchClass } from './notes.js';

// Frets on each string, low E first.
const byString = (notes) => [0, 1, 2, 3, 4, 5].map((s) => notes.filter(([string]) => string === s).map(([, fret]) => fret));

test('A minor pentatonic, all five boxes', () => {
  const known = {
    1: [[5, 8], [5, 7], [5, 7], [5, 7], [5, 8], [5, 8]],
    2: [[8, 10], [7, 10], [7, 10], [7, 9], [8, 10], [8, 10]],
    3: [[10, 12], [10, 12], [10, 12], [9, 12], [10, 13], [10, 12]],
    4: [[12, 15], [12, 15], [12, 14], [12, 14], [13, 15], [12, 15]],
    5: [[3, 5], [3, 5], [2, 5], [2, 5], [3, 5], [3, 5]],
  };
  for (const [box, frets] of Object.entries(known)) {
    const window = [Math.min(...frets.flat()), Math.max(...frets.flat())];
    assert.deepEqual(byString(boxNotes(Number(box), 'A', 'minor', window)), frets, `Box ${box}`);
  }
});

test('A minor Box 1 is frets 5 to 8', () => {
  assert.deepEqual(boxWindows(1, 'A', 'minor'), [[5, 8]]);
});

test('E minor Box 1 is in open position and again at fret 12', () => {
  assert.deepEqual(boxWindows(1, 'E', 'minor'), [[0, 3], [12, 15]]);
  assert.deepEqual(byString(boxNotes(1, 'E', 'minor')), [[0, 3], [0, 2], [0, 2], [0, 2], [0, 3], [0, 3]]);
});

test('A minor Box 4 fits in open position and at fret 12; the lowest is used unless you say', () => {
  assert.deepEqual(boxWindows(4, 'A', 'minor'), [[0, 3], [12, 15]]);
  assert.deepEqual(byString(boxNotes(4, 'A', 'minor')), [[0, 3], [0, 3], [0, 2], [0, 2], [1, 3], [0, 3]]);
});

test('C major pentatonic uses the same boxes as A minor', () => {
  for (const box of [1, 2, 3, 4, 5]) assert.deepEqual(boxNotes(box, 'C', 'major'), boxNotes(box, 'A', 'minor'));
});

test('each box sits on a CAGED chord shape', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((box) => boxShape(box, 'minor')), ['E', 'D', 'C', 'A', 'G']);
  assert.deepEqual([1, 2, 3, 4, 5].map((box) => boxShape(box, 'major')), ['G', 'E', 'D', 'C', 'A']);
});

test('every box in every key has two notes per string, all in the scale', () => {
  const steps = { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10] };
  for (const mode of ['major', 'minor']) {
    for (let pc = 0; pc < 12; pc++) {
      for (const box of [1, 2, 3, 4, 5]) {
        const key = keyName(pc, mode);
        const notes = boxNotes(box, key, mode);
        assert.ok(byString(notes).every((frets) => frets.length === 2), `${key} ${mode} Box ${box}`);
        const used = new Set(notes.map(([s, f]) => (pitchAt(s, f) - pitchClass(key) + 12) % 12));
        assert.deepEqual([...used].sort((a, b) => a - b), steps[mode]);
      }
    }
  }
});
