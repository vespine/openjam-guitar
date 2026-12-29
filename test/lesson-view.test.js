import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { canFinger } from '../scripts/validate-lessons.js';
import { keyVoicings, lessonNeck, lessonTab } from '../app/lessons.js';
import { isVoicing, parseFrets, shapeOf, shapeVoicing, shapesOf } from '../theory/caged.js';
import { chordFamily } from '../theory/keys.js';

const lesson = (id) => JSON.parse(readFileSync(join(import.meta.dirname, `../modules/jam/lessons/${id}.json`), 'utf8'));

test('a lesson with chords shows them as tab', () => {
  assert.equal(lessonTab(lesson('jam-e-1')).split('\n')[0], '   E  A  B  C♯m');
  assert.match(lessonTab(lesson('jam-e-1')), /^E\|-0--x--x--x----\|$/m);
});

test('a lesson with a box shows the box', () => {
  assert.match(lessonNeck(lesson('jam-e-3')).caption, /^E major pentatonic · Box 5, frets 6 to 9/);
  assert.match(lessonTab(lesson('jam-e-3')), /^E\|-7--9--/m);
});

const unit = (key) => [1, 2, 3, 4].map((n) => lesson(`jam-${key}-${n}`));
const fretsOf = (key, n) => Object.fromEntries(keyVoicings(unit(key)[n - 1], unit(key)).map(({ name, frets }) => [name, frets]));

test('chords 1 to 6 use the fingerings in the lesson, and fit 2 and 3 in beside them', () => {
  assert.deepEqual(fretsOf('e', 1), { E: '022100', 'F♯m': '244222', 'G♯m': '466444', A: 'x02220', B: 'x24442', 'C♯m': 'x46654' });
  assert.deepEqual(fretsOf('e', 2), { E: 'x79997', 'F♯m': 'xx4675', 'G♯m': '466444', A: '577655', B: '799877', 'C♯m': 'x46654' });
  assert.deepEqual([fretsOf('c', 1).Dm, fretsOf('c', 1).Em], ['xx0231', '022000']);
});

test('a lesson without its own chords uses the ones from the session before', () => {
  assert.deepEqual(fretsOf('c', 3), fretsOf('c', 2));
});

test('every chord button in every lesson shows a real, playable chord', () => {
  for (const key of ['e', 'a', 'g', 'd', 'c', 'f', 'bb']) {
    for (const each of unit(key)) {
      const voicings = keyVoicings(each, unit(key));
      assert.deepEqual(voicings.map(({ name }) => name), chordFamily(each.key));
      for (const { name, frets, fingers } of voicings) {
        assert.ok(isVoicing(parseFrets(frets), name), `${each.id} ${name} ${frets}`);
        assert.ok(canFinger(parseFrets(frets), fingers), `${each.id} ${name} ${frets} ${fingers}`);
        assert.ok(shapesOf(name).includes(shapeOf(frets, name)), `${each.id} ${name} ${frets} is one of the shapes`);
        // The other positions you can pick for it, low and an octave up.
        for (const shape of shapesOf(name)) {
          for (const octave of [0, 12]) {
            const other = shapeVoicing(shape, name, octave);
            assert.ok(canFinger(other.frets, other.fingers), `${name} ${shape} ${other.frets} ${other.fingers}`);
            assert.ok(isVoicing(other.frets, name), `${name} ${shape} ${other.frets}`);
          }
        }
      }
    }
  }
});

test('chords the lesson teaches are told apart from the rest of the key', () => {
  const taught = (each, others) => keyVoicings(each, others).filter((chord) => chord.taught).map(({ name }) => name);
  assert.deepEqual(taught(unit('e')[0], unit('e')), ['E', 'A', 'B', 'C♯m']);
  assert.deepEqual(taught(unit('e')[2], unit('e')), ['E', 'A', 'B', 'C♯m'], 'fills use the chords from the session before');
  const minor = { ...unit('e')[0], chords: [{ name: 'F♯m', frets: '244222', fingers: '134111' }] };
  assert.deepEqual(taught(minor, [minor]), ['F♯m']);
});
