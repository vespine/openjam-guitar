import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonProgress, tempoScale } from '../app/progress.js';

const played = (ts, bpm, more = {}) => ({ id: String(ts), ts, day: '2026-12-28', lesson: 'jam-e-1', bpm, feel: 2, ...more });
const progress = (...sessions) => lessonProgress({ id: 'jam-e-1' }, sessions);

test('a lesson not played yet', () => {
  assert.deepEqual(progress(played(1, 60, { lesson: 'jam-e-2' })), { state: 'new', best: null, plays: [] });
});

test('a lesson to play again is started; moving on finishes it', () => {
  assert.equal(progress(played(1, 60, { repeat: true })).state, 'started');
  assert.equal(progress(played(1, 60, { repeat: true }), played(2, 62, { repeat: false })).state, 'finished');
  assert.equal(progress(played(1, 60, { repeat: false }), played(2, 62, { repeat: true })).state, 'finished');
});

test('plays are in date order, and the best tempo leaves out rough sessions', () => {
  const { plays, best } = progress(played(3, 90, { feel: 1 }), played(1, 60), played(2, 72));
  assert.deepEqual(plays.map(({ bpm }) => bpm), [60, 72, 90]);
  assert.equal(best, 72);
});

test('with only rough sessions, the best is the best of those; without a tempo there is none', () => {
  assert.equal(progress(played(1, 60, { feel: 1 }), played(2, 55, { feel: 1 })).best, 60);
  assert.equal(progress(played(1, null)).best, null);
});

test('the scale has round numbers around the tempos, and never too many', () => {
  assert.deepEqual(tempoScale([60]), { low: 50, high: 70, ticks: [50, 60, 70] });
  assert.deepEqual(tempoScale([60, 66, 72]), { low: 50, high: 80, ticks: [50, 60, 70, 80] });
  assert.deepEqual(tempoScale([60, 140]), { low: 40, high: 160, ticks: [40, 60, 80, 100, 120, 140, 160] });
  for (const values of [[30], [260], [30, 260], [57, 63], [100, 171]]) {
    const { low, high, ticks } = tempoScale(values);
    assert.ok(low < Math.min(...values) && high > Math.max(...values) && ticks.length <= 7, String(values));
    assert.deepEqual([ticks[0], ticks.at(-1)], [low, high]);
  }
});
