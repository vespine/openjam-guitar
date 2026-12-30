import test from 'node:test';
import assert from 'node:assert/strict';
import { chordFamily, chordNotes, keyChords, keyName, majorFive, scale } from './keys.js';

const words = (text) => text.split(' ');

test('major scales are spelled with one of each letter', () => {
  const known = {
    C: 'C D E F G A B', G: 'G A B C D E F♯', D: 'D E F♯ G A B C♯', A: 'A B C♯ D E F♯ G♯',
    E: 'E F♯ G♯ A B C♯ D♯', B: 'B C♯ D♯ E F♯ G♯ A♯', 'F♯': 'F♯ G♯ A♯ B C♯ D♯ E♯',
    F: 'F G A B♭ C D E', 'B♭': 'B♭ C D E♭ F G A', 'E♭': 'E♭ F G A♭ B♭ C D',
    'A♭': 'A♭ B♭ C D♭ E♭ F G', 'D♭': 'D♭ E♭ F G♭ A♭ B♭ C',
  };
  for (const [key, notes] of Object.entries(known)) assert.deepEqual(scale(key, 'major'), words(notes), key);
});

test('natural minor scales', () => {
  assert.deepEqual(scale('A', 'minor'), words('A B C D E F G'));
  assert.deepEqual(scale('E', 'minor'), words('E F♯ G A B C D'));
  assert.deepEqual(scale('C', 'minor'), words('C D E♭ F G A♭ B♭'));
  assert.deepEqual(scale('G♯', 'minor'), words('G♯ A♯ B C♯ D♯ E F♯'));
});

test('no key we name needs a double sharp or double flat', () => {
  for (const mode of ['major', 'minor']) {
    for (let pc = 0; pc < 12; pc++) {
      for (const note of scale(keyName(pc, mode), mode)) assert.match(note, /^[A-G][♯♭]?$/);
    }
  }
});

test('keys use their usual names', () => {
  assert.deepEqual([1, 3, 6, 8, 10].map((pc) => keyName(pc, 'major')), ['D♭', 'E♭', 'F♯', 'A♭', 'B♭']);
  assert.deepEqual([1, 3, 6, 8, 10].map((pc) => keyName(pc, 'minor')), ['C♯', 'E♭', 'F♯', 'G♯', 'B♭']);
});

test('chord families: I ii iii IV V vi', () => {
  const known = {
    E: 'E F♯m G♯m A B C♯m', A: 'A Bm C♯m D E F♯m', G: 'G Am Bm C D Em',
    D: 'D Em F♯m G A Bm', C: 'C Dm Em F G Am', F: 'F Gm Am B♭ C Dm', 'B♭': 'B♭ Cm Dm E♭ F Gm',
  };
  for (const [key, chords] of Object.entries(known)) assert.deepEqual(chordFamily(key), words(chords), key);
});

test('the notes in a chord', () => {
  assert.deepEqual(chordNotes('E'), words('E G♯ B'));
  assert.deepEqual(chordNotes('C♯m'), words('C♯ E G♯'));
  assert.deepEqual(chordNotes('B♭'), words('B♭ D F'));
  assert.deepEqual(chordNotes('E7'), words('E G♯ B D'));
  assert.deepEqual(chordNotes('Am7'), words('A C E G'));
  assert.deepEqual(chordNotes('B♭7'), words('B♭ D F A♭'));
  for (const bad of ['E9', 'Emaj7', 'E77', 'E7m']) assert.throws(() => chordNotes(bad), RangeError, bad);
});

test('the six chords of a major or minor key, with their numbers', () => {
  const chords = (key) => keyChords(key).map(({ number, name }) => `${number} ${name}`).join(', ');
  assert.equal(chords('G'), '1 G, 2 Am, 3 Bm, 4 C, 5 D, 6 Em');
  assert.equal(chords('Em'), '1 Em, 3 G, 4 Am, 5 Bm, 6 C, 7 D', 'a minor 2 is diminished, so it is left out');
  assert.equal(chords('Dm'), '1 Dm, 3 F, 4 Gm, 5 Am, 6 B♭, 7 C');
});

test('the major 5 that pulls back to a minor key', () => {
  assert.deepEqual(['Em', 'Am', 'Dm', 'C♯m'].map(majorFive), ['B', 'E', 'A', 'G♯']);
});
