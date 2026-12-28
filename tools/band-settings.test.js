import test from 'node:test';
import assert from 'node:assert/strict';
import { BAND_DEFAULTS, BAND_GROUPS, bandTone } from './band-settings.js';
import { makeBackup, parseBackup } from '../app/backup.js';

const tone = (changes) => bandTone({ ...BAND_DEFAULTS, ...changes });
const close = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.01, `${a} is not about ${b}`);

test('the defaults are the sound you first heard', () => {
  const t = tone({});
  assert.deepEqual(t.volume, { kick: 1, snare: 1, hat: 1, bass: 1, chord: 1 });
  close(t.kickPitch, 58);
  close(t.snareTone, 1697);
  close(t.bassTone, 320);
  close(t.padTone, 1000);
  close(t.padSwell, 0.08);
  assert.deepEqual([t.bassLength, t.padDetune, t.reverb, t.bassWave, t.padWave], [1, 7, 0, 'sawtooth', 'sawtooth']);
});

test('volume goes from silent to double', () => {
  assert.equal(tone({ kickVolume: 0 }).volume.kick, 0);
  assert.equal(tone({ kickVolume: 100 }).volume.kick, 2);
});

test('every slider changes something, all the way along', () => {
  for (const { items } of BAND_GROUPS) {
    for (const { key, options } of items) {
      const steps = options ? options.map((_, i) => i) : [0, 25, 50, 75, 100];
      assert.equal(new Set(steps.map((value) => JSON.stringify(tone({ [key]: value })))).size, steps.length, key);
    }
  }
});

test('band settings are kept in a backup, and wrong ones are refused', () => {
  const settings = { weeklyTarget: 3, ...BAND_DEFAULTS, reverb: 40 };
  const file = (changes) => JSON.stringify(makeBackup({ sessions: [], settings: { ...settings, ...changes } }));
  assert.deepEqual(parseBackup(file({})).settings, settings);
  assert.throws(() => parseBackup(file({ reverb: 101 })), /damaged/);
  assert.throws(() => parseBackup(file({ bassWave: 3 })), /damaged/);
});
