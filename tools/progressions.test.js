import test from 'node:test';
import assert from 'node:assert/strict';
import { COMMON, PROGRESSIONS, isProgression, numbersFor, progressionIn, withBars, withScale } from './progressions.js';
import { bandNotes } from './band.js';
import { pitchClass } from '../theory/notes.js';

const chords = (id, key) => progressionIn(PROGRESSIONS.find((each) => each.id === id), pitchClass(key));
const names = (id, key) => chords(id, key).chords.join(' ');

test('rock and pop in E and G', () => {
  assert.equal(names('rock', 'E'), 'E A B E');
  assert.equal(names('pop', 'E'), 'E B C♯m A');
  assert.equal(names('pop', 'G'), 'G D Em C');
});

test('a 12-bar blues in A', () => {
  assert.equal(names('blues', 'A'), 'A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7');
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
  assert.deepEqual(chords('minor', 'A').numbers, ['1', '6', '7', '1']);
});

test('every progression can be played in all twelve keys', () => {
  for (let pc = 0; pc < 12; pc++) {
    [...PROGRESSIONS, ...COMMON].forEach((progression) => {
      assert.ok(isProgression(progression), progression.name);
      const { chords, numbers } = progressionIn(progression, pc);
      assert.equal(chords.length % 4, 0);
      assert.equal(chords.length, numbers.length);
      for (const chord of chords) {
        assert.match(chord, /^[A-G][♯♭]?m?7?$/);
        assert.ok(bandNotes({ sound: 'band', chord, beat: 0 }).length);
      }
    });
  }
});

test('the common ones in E', () => {
  const inE = Object.fromEntries(COMMON.map((each) => [each.name, progressionIn(each, pitchClass('E')).chords.join(' ')]));
  assert.deepEqual(inE, {
    Fifties: 'E C♯m A B',
    'Emotional pop': 'C♯m A E B',
    Folk: 'E A E B',
    'Classic rock': 'E D A E',
    'Jazz turnaround': 'F♯m7 B7 E E',
    Canon: 'E B C♯m G♯m A E A B',
    'Quick-change blues': 'E7 A7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7',
    'Minor rock': 'Em D C D',
  });
});

test('the seventh chord of a major key is the flat one, and says so', () => {
  assert.deepEqual(progressionIn({ numbers: [1, 7, 4, 1], minor: false }, pitchClass('A')), { key: 'A', chords: ['A', 'G', 'D', 'A'], numbers: ['1', '♭7', '4', '1'] });
});

test('a minor key has no 2, which would be diminished', () => {
  assert.deepEqual(numbersFor(false), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(numbersFor(true), [1, 3, 4, 5, 'V', 6, 7]);
});

test('a minor key can borrow the major 5', () => {
  const pull = { numbers: [1, 4, 'V', 1], minor: true };
  assert.ok(isProgression(pull));
  assert.ok(!isProgression({ ...pull, minor: false }));
  assert.deepEqual(progressionIn(pull, pitchClass('E')), { key: 'Em', chords: ['Em', 'Am', 'B', 'Em'], numbers: ['1', '4', '5', '1'] });
  assert.deepEqual(withScale(pull, false).numbers, [1, 4, 5, 1]);
});

test('more bars repeat what is there, and fewer keep the start', () => {
  const four = { numbers: [1, 6, 4, 5], minor: false };
  assert.deepEqual(withBars(four, 8).numbers, [1, 6, 4, 5, 1, 6, 4, 5]);
  assert.deepEqual(withBars(withBars(four, 12), 4), four);
});

test('switching between major and minor keeps the numbers, apart from 2', () => {
  assert.deepEqual(withScale({ numbers: [2, 5, 1, 7], minor: false }, true), { numbers: [4, 5, 1, 7], minor: true });
  assert.deepEqual(withScale({ numbers: [1, 7, 6, 7], minor: true }, false), { numbers: [1, 7, 6, 7], minor: false });
});

test('only progressions the band can play are accepted', () => {
  const good = { numbers: [1, 6, 4, 5], minor: false };
  assert.ok(isProgression(good));
  for (const bad of [null, [], {}, { ...good, minor: 1 }, { ...good, numbers: [1, 2, 3] }, { ...good, numbers: [1, 8, 4, 5] },
    { ...good, numbers: [1, '6', 4, 5] }, { numbers: [2, 5, 1, 1], minor: true }]) assert.ok(!isProgression(bad), JSON.stringify(bad));
});

test('any bar can be a seventh', () => {
  const mine = { numbers: [1, 4, 'V', 1], minor: true, sevenths: [false, true, true, false] };
  assert.ok(isProgression(mine));
  assert.deepEqual(progressionIn(mine, pitchClass('A')).chords, ['Am', 'Dm7', 'E7', 'Am']);
  assert.deepEqual(progressionIn(mine, pitchClass('A')).numbers, ['1', '4', '5', '1']);
  assert.deepEqual(withBars(mine, 8).sevenths, [false, true, true, false, false, true, true, false]);
  assert.deepEqual(withScale(mine, false).sevenths, mine.sevenths);
});

test('a progression saved before there were sevenths still works', () => {
  const old = { numbers: [1, 6, 4, 5], minor: false };
  assert.ok(isProgression(old));
  assert.deepEqual(progressionIn(old, pitchClass('E')).chords, ['E', 'C♯m', 'A', 'B']);
  for (const sevenths of [[true], [1, 0, 0, 0], 'yes', null]) assert.ok(!isProgression({ ...old, sevenths }), JSON.stringify(sevenths));
});
