import test from 'node:test';
import assert from 'node:assert/strict';
import { PROGRESSIONS, progressionIn } from './progressions.js';
import { pitchClass } from '../theory/notes.js';

const chords = (id, key) => progressionIn(PROGRESSIONS.findIndex((each) => each.id === id), pitchClass(key));
const names = (id, key) => chords(id, key).chords.join(' ');

test('rock and pop in E and G', () => {
  assert.equal(names('rock', 'E'), 'E A B E');
  assert.equal(names('pop', 'E'), 'E B C♯m A');
  assert.equal(names('pop', 'G'), 'G D Em C');
});

test('a 12-bar blues in A', () => {
  assert.equal(names('blues', 'A'), 'A A A A D D A A E D A E');
});

test('the minor one is 1 6 7 1, all from the minor key', () => {
  assert.equal(names('minor', 'A'), 'Am F G Am');
  assert.equal(names('minor', 'E'), 'Em C D Em');
  assert.equal(names('minor', 'C♯'), 'C♯m A B C♯m');
});

test('each says its key, and a number for every chord', () => {
  assert.equal(chords('rock', 'E').key, 'E');
  assert.equal(chords('minor', 'C♯').key, 'C♯m');
  assert.equal(chords('rock', 'C♯').key, 'D♭');
  assert.deepEqual(chords('minor', 'A').numbers, [1, 6, 7, 1]);
});

test('every progression can be played in all twelve keys', () => {
  for (let pc = 0; pc < 12; pc++) {
    PROGRESSIONS.forEach((_, i) => {
      const { chords, numbers } = progressionIn(i, pc);
      assert.equal(chords.length % 4, 0);
      assert.equal(chords.length, numbers.length);
      for (const chord of chords) assert.match(chord, /^[A-G][♯♭]?m?$/);
    });
  }
});
