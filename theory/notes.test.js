import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERVALS, frequency, noteAbove, pitchAt, pitchClass } from './notes.js';

test('note names give their place in the octave, counting from C', () => {
  const known = { C: 0, 'C♯': 1, 'D♭': 1, E: 4, 'E♯': 5, 'F♭': 4, 'G♯': 8, 'A♭': 8, A: 9, 'B♯': 0, 'C♭': 11 };
  for (const [name, pc] of Object.entries(known)) assert.equal(pitchClass(name), pc, name);
});

test('things that are not note names are refused', () => {
  for (const name of ['', 'H', 'Em', 'e', 'C♯♭']) assert.throws(() => pitchClass(name), RangeError, name);
});

test('the open strings are E A D G B E', () => {
  const open = [0, 1, 2, 3, 4, 5].map((string) => pitchAt(string, 0));
  assert.deepEqual(open, ['E', 'A', 'D', 'G', 'B', 'E'].map(pitchClass));
});

test('fretted notes', () => {
  assert.equal(pitchAt(0, 5), pitchClass('A'));
  assert.equal(pitchAt(3, 9), pitchClass('E'));
  assert.equal(pitchAt(4, 1), pitchClass('C'));
  assert.equal(pitchAt(1, 12), pitchClass('A'));
});

test('an interval above a note uses the right letter', () => {
  const major3 = 4;
  const known = { C: 'E', E: 'G♯', A: 'C♯', D: 'F♯', 'E♭': 'G', 'A♭': 'C', 'F♯': 'A♯', 'D♭': 'F', B: 'D♯' };
  for (const [root, third] of Object.entries(known)) assert.equal(noteAbove(root, major3), third, root);
  assert.equal(noteAbove('C', 3), 'E♭');
  assert.equal(noteAbove('C♯', 3), 'E');
  assert.equal(noteAbove('G', 10), 'F');
  assert.equal(noteAbove('E♭', 8), 'C♭');
});

test('every interval has a short label', () => {
  assert.deepEqual([0, 3, 4, 7, 10].map((n) => INTERVALS[n].label), ['R', '♭3', '3', '5', '♭7']);
});

test('pitch in hertz, from the MIDI note number', () => {
  assert.equal(frequency(69), 440);
  assert.equal(frequency(57), 220);
  assert.equal(frequency(64).toFixed(2), '329.63');
});

test('double sharps and flats can be read as well as written', () => {
  assert.equal(noteAbove('D♯', 4), 'F♯♯');
  assert.equal(pitchClass('F♯♯'), pitchClass('G'));
  assert.equal(pitchClass('B♭♭'), pitchClass('A'));
});
