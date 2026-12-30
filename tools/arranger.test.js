import test from 'node:test';
import assert from 'node:assert/strict';
import { Arranger, quieter } from './arranger.js';

const rock = { sound: 'band', chords: ['E', 'A', 'B', 'E'], countIn: true };
const pop = { sound: 'band', chords: ['E', 'B', 'C♯m', 'A'], countIn: true };
const pulse = { sound: 'pulse' };

// What each bar plays, from one beat to another: 'drums' or the chord.
const bars = (arranger, from, to) => {
  const heard = [];
  for (let beat = from; beat < to; beat++) {
    const { sound, chord } = arranger.at(beat);
    if (beat % 4 === 0) heard.push(chord ?? sound);
  }
  return heard.join(' ');
};
const started = (backing) => {
  const arranger = new Arranger();
  arranger.start(backing);
  return arranger;
};

test('a lesson starts with a bar of drums, then loops the chords', () => {
  assert.equal(bars(started(rock), 0, 28), 'drums E A B E E A');
});

test('without a count-in, the chords start at once', () => {
  assert.equal(bars(started({ ...rock, countIn: false }), 0, 12), 'E A B');
});

test('it says which chord is next, also during the bar of drums', () => {
  const arranger = started(rock);
  assert.deepEqual(arranger.at(1), { sound: 'drums', chord: null, upcoming: 'E', bar: null });
  assert.deepEqual(arranger.at(9), { sound: 'band', chord: 'A', upcoming: 'B', bar: 1 });
});

test('it says which bar of the loop it is, as a chord can come round twice', () => {
  const arranger = started({ ...rock, countIn: false });
  assert.deepEqual([0, 4, 12, 15, 16].map((beat) => arranger.at(beat).bar), [0, 1, 3, 3, 0]);
});

test('a new part starts on the next bar, not at the end of the loop, with a bar of drums before its chords', () => {
  const arranger = started(rock);
  bars(arranger, 0, 9);
  arranger.change(pop, 'bar');
  assert.equal(arranger.at(11).chord, 'A', 'the chord it was on is finished first');
  assert.equal(bars(arranger, 12, 28), 'drums E B C♯m');
});

test('a part without chords also starts on the next bar', () => {
  const arranger = started(rock);
  bars(arranger, 0, 9);
  arranger.change({ sound: 'drums' }, 'bar');
  assert.equal(bars(arranger, 12, 20), 'drums drums');
});

test('the same chords carry straight on', () => {
  const arranger = started(rock);
  bars(arranger, 0, 9);
  arranger.change({ ...rock, countIn: false }, 'bar');
  assert.equal(bars(arranger, 9, 28), 'B E E A');
});

test('drums and pulse need no count-in', () => {
  const arranger = started(pulse);
  bars(arranger, 0, 6);
  arranger.change({ sound: 'drums' }, 'bar');
  assert.equal(arranger.at(7).sound, 'pulse');
  assert.equal(bars(arranger, 8, 12), 'drums');
  arranger.change(rock, 'bar');
  assert.equal(bars(arranger, 12, 24), 'drums E A');
});

test('a new key in free practice is heard on the next beat, at the same place in the loop', () => {
  const arranger = started({ sound: 'band', chords: ['E', 'A', 'B', 'E'] });
  bars(arranger, 0, 6);
  arranger.change({ sound: 'band', chords: ['A', 'D', 'E', 'A'] }, 'now');
  assert.equal(arranger.at(6).chord, 'D');
});

test('only the last change counts', () => {
  const arranger = started(rock);
  bars(arranger, 0, 9);
  arranger.change(pop, 'bar');
  arranger.change(rock, 'bar');
  assert.equal(bars(arranger, 9, 20), 'B E');
});

test('your setting is the most you hear', () => {
  assert.equal(quieter('band', 'drums'), 'drums');
  assert.equal(quieter('pulse', 'band'), 'pulse');
  assert.equal(quieter('bass', 'bass'), 'bass');
});
