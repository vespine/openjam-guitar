import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkLesson, checkModules } from '../scripts/validate-lessons.js';

const root = join(import.meta.dirname, '..');

const good = {
  id: 'jam-e-1', title: 'Key of E: the chords', key: 'E', intro: 'Two chords.',
  drill: { text: 'E to A, one strum per beat', startBpm: 60 },
  steps: [{ text: 'Play E.', seconds: 120 }, { text: 'Play A.', seconds: 180 }], apply: { text: 'Make something up.' }, done: 'It loops 4 times.',
  chords: [
    { name: 'E', frets: '022100', fingers: '023100' },
    { name: 'A', frets: 'x02220', fingers: 'x01230' },
  ],
  neck: { show: 'chord', shape: 'A' },
};
const problems = (changes) => checkLesson({ ...good, ...changes }).join('\n');
const chord = (name, frets, fingers) => ({ chords: [{ name, frets, fingers }] });

test('every lesson in the app is valid', () => {
  assert.deepEqual(checkModules(root), []);
});

test('a good lesson has no problems', () => {
  assert.equal(problems({}), '');
  assert.equal(problems(chord('E', 'x x 14 13 12 12', 'xx4211')), '');
});

test('missing, empty, misspelled and wrong kinds of field are caught', () => {
  assert.match(problems({ done: undefined }), /done is missing/);
  assert.match(problems({ title: '' }), /title is empty/);
  assert.match(problems({ stepz: [] }), /stepz is not a known field/);
  assert.match(problems({ steps: 'Play' }), /steps should be a list/);
  assert.match(problems({ steps: [{ text: 'ok', seconds: 150 }, { text: 3, seconds: 150 }] }), /steps\[1\]\.text should be text/);
  assert.match(problems({ drill: { text: 'x', startBpm: 500 } }), /drill\.startBpm should be at most 260/);
  assert.match(problems({ key: 'H' }), /key does not look right/);
});

test('a chord whose notes do not match its name is caught', () => {
  assert.match(problems(chord('E', '022000', '023000')), /E 022000 does not play E/);
});

test('a chord from another key is caught', () => {
  assert.match(problems(chord('C', 'x32010', 'x32010')), /C is not in the key of E/);
});

test('steps that do not fill the 5 minutes of Focus are caught', () => {
  assert.match(problems({ steps: [{ text: 'a', seconds: 60 }, { text: 'b', seconds: 60 }] }), /steps take 120 seconds, but Focus is 300/);
});

test('an impossible alternative fingering is caught', () => {
  const a = { name: 'A', frets: 'x02220', fingers: 'x02340' };
  assert.equal(problems({ chords: [{ ...a, altFingers: 'x01230' }] }), '');
  assert.match(problems({ chords: [{ ...a, altFingers: 'x01200' }] }), /can't be played with fingers x01200/);
});

test('impossible fingerings are caught', () => {
  assert.match(problems(chord('E', '022100', '023000')), /fingers/);
  assert.match(problems(chord('E', '022100', '021300')), /fingers/, 'ring finger behind the index');
  assert.match(problems(chord('E', '022100', '021100')), /fingers/, 'one finger on two frets');
});

test('the neck needs a shape for chords and a box for pentatonics', () => {
  assert.match(problems({ neck: { show: 'chord', box: 1 } }), /neck\.box only goes with a pentatonic/);
  assert.match(problems({ neck: { show: 'major', shape: 'A' } }), /neck\.shape only goes with chord/);
  assert.equal(problems({ neck: { show: 'major', box: 5 } }), '');
});

test('the band only plays chords of the key, and only when its sound has chords', () => {
  const apply = (band) => problems({ apply: { text: 'Jam.', band } });
  assert.equal(apply({ sound: 'drums' }), '');
  assert.equal(apply({ sound: 'band', chords: ['E', 'C♯m'] }), '');
  assert.match(apply({ sound: 'band', chords: ['E', 'C'] }), /plays C, which is not in the key of E/);
  assert.match(apply({ sound: 'bass' }), /band with bass should have chords/);
  assert.match(apply({ sound: 'drums', chords: ['E'] }), /band with drums should not have chords/);
  assert.match(apply({ sound: 'brass' }), /should be one of drums, bass, band/);
});

test("wherever a lesson's text names a progression, the band plays it", () => {
  for (const key of 'eagdc') {
    for (const n of [1, 2, 3, 4]) {
      const lesson = JSON.parse(readFileSync(join(root, `modules/jam/lessons/jam-${key}-${n}.json`), 'utf8'));
      for (const { text, band } of [lesson.drill, ...lesson.steps, lesson.apply]) {
        const named = text.match(/(?:[A-G]♯?m?, ){3}[A-G]♯?m?(?![\w♯])/);
        if (named && band) assert.equal(band.chords.join(', '), named[0], `${lesson.id}: ${text}`);
      }
    }
  }
});
