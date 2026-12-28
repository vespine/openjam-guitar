import test from 'node:test';
import assert from 'node:assert/strict';
import { BAND_DEFAULTS, BAND_GROUPS, bandPresets, bandTone } from './band-settings.js';
import { makeBackup, parseBackup } from '../app/backup.js';

const tone = (changes) => bandTone({ ...BAND_DEFAULTS, ...changes });
const close = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.01, `${a} is not about ${b}`);

test('the middle of each slider is the sound the band started with', () => {
  const t = tone(Object.fromEntries(Object.keys(BAND_DEFAULTS).map((key) => [key, 50])));
  assert.deepEqual(t.volume, { kick: 1, snare: 1, hat: 1, bass: 1, chord: 1 });
  close(t.kickPitch, 58);
  close(t.snareTone, 1697);
  close(t.bassTone, 320);
  close(t.padTone, 1000);
  close(t.padSwell, 0.08);
  assert.equal(t.padDetune, 7);
});

test('before anything is saved, preset 1 is the sound you have now', () => {
  const now = { ...BAND_DEFAULTS, reverb: 77 };
  assert.deepEqual(bandPresets({ ...now, weeklyTarget: 3 }), [now, BAND_DEFAULTS, BAND_DEFAULTS]);
});

test('saved presets are used, with defaults for any setting added since', () => {
  const [one, two] = bandPresets({ ...BAND_DEFAULTS, bandPresets: [{ reverb: 5 }, { ...BAND_DEFAULTS, kickPitch: 9 }, {}] });
  assert.deepEqual(one, { ...BAND_DEFAULTS, reverb: 5 });
  assert.equal(two.kickPitch, 9);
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

test('presets are kept in a backup, and wrong ones are refused', () => {
  const settings = { bandPreset: 2, bandPresets: [BAND_DEFAULTS, { ...BAND_DEFAULTS, reverb: 9 }, BAND_DEFAULTS] };
  const file = (changes) => JSON.stringify(makeBackup({ sessions: [], settings: { ...settings, ...changes } }));
  assert.deepEqual(parseBackup(file({})).settings, settings);
  for (const bad of [{ bandPreset: 3 }, { bandPresets: [] }, { bandPresets: [1, 2, 3] },
    { bandPresets: [{ reverb: 500 }, {}, {}] }, { bandPresets: [{ surprise: 1 }, {}, {}] }]) {
    assert.throws(() => parseBackup(file(bad)), /damaged/, JSON.stringify(bad));
  }
});
