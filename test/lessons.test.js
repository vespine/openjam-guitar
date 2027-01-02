import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chordShape, fretRange, parseFrets } from '../theory/caged.js';
import { chordNotes, keyChords, parseChord } from '../theory/keys.js';
import { pitchAt, pitchClass } from '../theory/notes.js';
import { neckModel } from '../tools/fretboard.js';
import { drillSteps } from '../app/steps.js';
import { partNeck } from '../app/lessons.js';
import { checkBorrowed, checkLesson, checkModules } from '../scripts/validate-lessons.js';

const root = join(import.meta.dirname, '..');

const lessons = ['jam', 'neck'].flatMap((id) => {
  const folder = join(root, 'modules', id, 'lessons');
  return readdirSync(folder).map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')));
});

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

test('a drill has either one job or several that fill its 3 minutes', () => {
  const drill = (fields) => problems({ drill: { startBpm: 60, ...fields } });
  const steps = [{ text: 'Pick.', seconds: 60 }, { text: 'Strum.', seconds: 120, band: { sound: 'drums' } }];
  assert.equal(drill({ steps }), '');
  assert.match(drill({}), /drill needs text or steps/);
  assert.match(drill({ steps, text: 'Both.' }), /drill with steps should not have its own text or band/);
  assert.match(drill({ steps: steps.toReversed().slice(1).concat(steps[0]) }), /drill steps take 120 seconds, but Drill is 180/);
  assert.match(drill({ steps: [steps[0], { ...steps[1], band: { sound: 'band', chords: ['C'] } }] }), /plays C, which is not in the key/);
});

test('strumming patterns go down on the beat and up in between', () => {
  const strum = (pattern) => problems({ apply: { text: 'Jam.', strum: pattern } });
  assert.equal(strum('D-DU-UDU'), '');
  assert.equal(strum('L-H-L-HU'), '', 'thick (low) and thin (high) strings');
  assert.match(strum('DL-U-UDU'), /should go down on the beat/);
  assert.match(strum('DDDU-UDU'), /strum DDDU-UDU should go down on the beat and up in between/);
  assert.match(strum('D-D'), /does not look right/);
  assert.match(strum('--------'), /strum -------- has no strums/);
});

test('a step can show its own shapes, boxes or the chords of an earlier lesson', () => {
  const neck = (own) => problems({ apply: { text: 'Jam.', neck: own } });
  assert.equal(neck({ show: 'chord', shapes: ['C', 'A'] }), '');
  assert.equal(neck({ show: 'major', boxes: [4, 5] }), '');
  assert.equal(neck({ lesson: 'jam-e-1' }), '');
  assert.match(neck({ show: 'chord', boxes: [4] }), /needs shapes/);
  assert.match(neck({ show: 'major', shapes: ['C'] }), /needs boxes/);
  assert.match(neck({ show: 'chord', shapes: ['Am'] }), /should be from C, A, G, E, D/);
  assert.match(neck({ show: 'major', boxes: [4], lesson: 'jam-e-1' }), /either a lesson or something to show/);
  assert.match(neck({}), /either a lesson or something to show/);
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
  for (const lesson of lessons) {
    for (const { text, band } of [...drillSteps(lesson), ...lesson.steps, lesson.apply]) {
      const named = text.match(/(?:[A-G][♯♭]?m?, ){3}[A-G][♯♭]?m?(?![\w♯♭])/);
      if (named && band) assert.equal(band.chords.join(', '), named[0], `${lesson.id}: ${text}`);
    }
  }
});

// What a lesson says in words, checked against the neck.
const inText = (pattern, use) => {
  let found = 0;
  for (const lesson of lessons) {
    for (const text of [lesson.intro, ...drillSteps(lesson).map((step) => step.text), ...lesson.steps.map((step) => step.text)]) {
      for (const match of text.matchAll(pattern)) {
        use(lesson, ...match.slice(1));
        found++;
      }
    }
  }
  return found;
};

test('"F is the A shape at fret 8" is true of the chord in the tab', () => {
  const found = inText(/([A-G][♯♭]?m?) is the ([A-G])m? shape at fret (\d+)/gu, (lesson, name, shape, fret) => {
    const { frets } = lesson.chords.find((chord) => chord.name === name);
    assert.deepEqual(parseFrets(frets), chordShape(shape, name), `${lesson.id} ${name}`);
    assert.equal(fretRange(parseFrets(frets))[0], Number(fret), `${lesson.id} ${name}`);
  });
  assert.equal(found, 37);
});

test('"all between frets 5 and 10" covers exactly the chords in the tab', () => {
  const found = inText(/all between frets (\d+) and (\d+)/g, (lesson, ...range) => {
    assert.deepEqual(fretRange(lesson.chords.flatMap(({ frets }) => parseFrets(frets))), range.map(Number), lesson.id);
  });
  assert.equal(found, 10);
});

test('landing spots are the home note, and every one in the box', () => {
  const STRINGS = ['low E', 'A', 'D', 'G', 'B', 'high e'];
  const spots = {};
  const home = (lesson) => pitchClass(parseChord(lesson.key).root);
  inText(/(low E|A|D|G|B|high e) string (?:fret (\d+)|open)/g, (lesson, string, fret = '0') => {
    assert.equal(pitchAt(STRINGS.indexOf(string), Number(fret)), home(lesson), `${lesson.id} ${string} ${fret}`);
    (spots[lesson.id] ??= []).push(`${string} ${fret}`);
  });
  for (const lesson of lessons.filter(({ steps }) => steps.some(({ text }) => text.includes('landing spots')))) {
    // The boxes on the neck at that step, which can be several side by side.
    const { neck = { show: lesson.neck.show, boxes: [lesson.neck.box] } } = lesson.steps.find(({ text }) => text.includes('landing spots'));
    const { windows } = neckModel({ pc: home(lesson), mode: neck.show, pick: neck.boxes });
    const [first, last] = [Math.min(...windows.flat()), Math.max(...windows.flat())];
    const roots = STRINGS.flatMap((string, i) => Array.from({ length: last - first + 1 }, (_, n) => first + n)
      .filter((fret) => pitchAt(i, fret) === home(lesson)).map((fret) => `${string} ${fret}`));
    assert.deepEqual(spots[lesson.id], roots, lesson.id);
    if (first === 0) continue; // open strings, so not one finger per fret
    const fingers = lesson.steps[0].text.match(/index on (\d+).*little finger on (\d+)/);
    assert.deepEqual([Number(fingers[1]), Number(fingers[2])], [first, last], lesson.id);
  }
  assert.equal(Object.keys(spots).length, 11);
});

test('the intro lists the chords of the key', () => {
  const found = inText(/mostly use these chords: ([^.]+)\./g, (lesson, chords) => assert.equal(chords, keyChords(lesson.key).map(({ name }) => name).join(', '), lesson.id));
  assert.equal(found, 10);
});

test('a minor key has its own chords, plus the major 5', () => {
  const minor = (changes) => problems({ key: 'Em', neck: { show: 'chord', shape: 'Am' }, ...chord('Em', '022000', '023000'), ...changes });
  assert.equal(minor({}), '');
  assert.equal(minor(chord('B', 'x24442', 'x12341')), '');
  assert.match(minor(chord('E', '022100', '023100')), /E is not in the key of Em/);
  assert.match(problems(chord('Bm', 'x24432', 'x13421')), /Bm is not in the key of E/);
  assert.match(minor({ neck: { show: 'chord', shape: 'A' } }), /neck\.shape should be one of Am, Em, Dm/);
  assert.match(problems({ neck: { show: 'chord', shape: 'Am' } }), /neck\.shape should be one of C, A, G, E, D/);
});

test('where a drill uses only the thin strings, they have the note that makes each chord major or minor', () => {
  let found = 0;
  for (const lesson of lessons) {
    for (const { band } of drillSteps(lesson).filter(({ strum }) => strum === 'H-H-H-H-')) {
      const { chords } = lessons.find(({ id }) => id === lesson.id.replace(/\d$/, '1')); // last session's
      for (const name of band.chords) {
        const frets = parseFrets(chords.find((chord) => chord.name === name).frets).slice(3);
        const played = new Set(frets.map((fret, i) => pitchAt(i + 3, fret)));
        assert.ok(played.has(pitchClass(chordNotes(name)[1])), `${lesson.id} ${name}`);
        found++;
      }
    }
  }
  assert.equal(found, 20);
});

test('a part shows its own shapes or boxes, or an earlier lesson, and otherwise the lesson', () => {
  const find = (id) => lessons.find((lesson) => lesson.id === id);
  const view = (id, neck) => {
    const { from, ...rest } = partNeck(find(id), neck, ['1', '2', '3', '4'].map((n) => find(id.replace(/\d$/, n))));
    return { from: from.id, ...rest };
  };
  assert.deepEqual(view('jam-e-2', undefined), { from: 'jam-e-2', show: 'chord', pick: 'A', own: false });
  assert.equal(view('jam-e-2', { lesson: 'jam-e-1' }).from, 'jam-e-1');
  assert.deepEqual(view('neck-c-4', { show: 'major', boxes: [4, 5] }), { from: 'neck-c-4', show: 'major', pick: [4, 5], own: true });
});

test('chords can only be borrowed from an earlier lesson in the unit', () => {
  const inUnit = (neck) => checkBorrowed({ ...good, id: 'b', apply: { text: 'Jam.', neck } }, [{ ...good, id: 'a' }, { ...good, id: 'b' }, { ...good, id: 'c' }]);
  assert.deepEqual(inUnit({ lesson: 'a' }), []);
  assert.match(inUnit({ lesson: 'c' }).join(), /neck\.lesson c is not an earlier lesson/);
  assert.match(inUnit({ lesson: 'zz' }).join(), /neck\.lesson zz is not an earlier lesson/);
});

test('a part that names its chords as open, low or from another session has those on the neck', () => {
  let found = 0;
  for (const lesson of lessons.filter(({ id }) => /^jam-.*-[34]$/.test(id))) {
    const parts = [...drillSteps(lesson), ...lesson.steps];
    parts.forEach(({ text, neck }, i) => {
      const session = /^Last session's/.test(text) ? '2' : /^Session 1's|first session's|with (?:the low|open) chords/.test(text) ? '1' : null;
      if (!session) return;
      assert.equal(neck?.lesson, lesson.id.replace(/\d$/, session), `${lesson.id}: ${text}`);
      // "Same chords" steps after it keep them.
      if (i === 0) for (const same of parts.slice(1, 3)) assert.deepEqual(same.neck, neck, `${lesson.id}: ${same.text}`);
      found++;
    });
  }
  assert.equal(found, 17);
});
