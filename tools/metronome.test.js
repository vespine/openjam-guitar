import test from 'node:test';
import assert from 'node:assert/strict';
import { addTap, clampBpm, pulseMidi, takeBeats, tapTempo } from './metronome.js';
import { frequency, pitchClass } from '../theory/notes.js';

test('in E the pulse is the pitch of the open high string', () => {
  assert.equal(frequency(pulseMidi(pitchClass('E'), 1)).toFixed(2), '329.63');
});

test('beat 1 is the same note an octave up; beats 2, 3 and 4 are not', () => {
  const beats = [0, 1, 2, 3, 4].map((beat) => pulseMidi(pitchClass('A'), beat));
  assert.deepEqual(beats, [81, 69, 69, 69, 81]);
});

test('beats are evenly spaced', () => {
  const { beats, next } = takeBeats({ time: 10, beat: 0 }, { now: 9.95, ahead: 1.1, bpm: 120 });
  assert.deepEqual(beats, [{ time: 10, beat: 0 }, { time: 10.5, beat: 1 }, { time: 11, beat: 2 }]);
  assert.deepEqual(next, { time: 11.5, beat: 3 });
});

test('after a stall, missed beats are skipped, not played all at once, and the count is kept', () => {
  const { beats } = takeBeats({ time: 10, beat: 0 }, { now: 12.1, ahead: 0.5, bpm: 120 });
  assert.deepEqual(beats, [{ time: 12.5, beat: 5 }]);
});

test('tempo stays between 30 and 260 whole beats a minute', () => {
  assert.deepEqual([10, 90.4, 500].map(clampBpm), [30, 90, 260]);
});

test('tapping sets the tempo', () => {
  assert.equal(tapTempo([0]), null);
  assert.equal(tapTempo([0, 500, 1000]), 120);
  assert.equal(tapTempo([0, 990, 2010, 3000]), 60);
});

test('a long gap starts a new count', () => {
  assert.deepEqual(addTap([0, 500], 1000), [0, 500, 1000]);
  assert.deepEqual(addTap([0, 500], 5000), [5000]);
});
