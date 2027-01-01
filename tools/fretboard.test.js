import test from 'node:test';
import assert from 'node:assert/strict';
import { pickString, stringsModel, neckModel, shapesModel, voicingModel } from './fretboard.js';
import { pitchClass } from '../theory/notes.js';
import { numbersFor, progressionIn } from './progressions.js';

const neck = (key, mode, pick = 'all') => neckModel({ pc: pitchClass(key), mode, pick });
const [LOW_E, A, , G] = [0, 1, 2, 3];

test('notes are named for the key', () => {
  assert.equal(neck('E', 'chord').cells[LOW_E][4].note, 'G♯');
  assert.equal(neck('A♭', 'chord').cells[LOW_E][4].note, 'A♭');
  assert.equal(neck('C', 'minor').cells[A][6].note, 'E♭');
});

test('roots, chord notes and extra scale notes are told apart', () => {
  const { cells } = neck('A', 'minor');
  assert.deepEqual(cells[LOW_E][5], { note: 'A', interval: 'R', kind: 'root', faded: false });
  assert.deepEqual(cells[LOW_E][8], { note: 'C', interval: '♭3', kind: 'chord', faded: false });
  assert.deepEqual(cells[A][5], { note: 'D', interval: '4', kind: 'extra', faded: false });
  assert.equal(cells[LOW_E][6], null);
});

test('picking a box fades the notes outside it', () => {
  const { cells, windows, caption } = neck('A', 'minor', 1);
  assert.deepEqual(windows, [[5, 8]]);
  assert.equal(cells[LOW_E][5].faded, false);
  assert.equal(cells[LOW_E][3].faded, true);
  assert.equal(caption, 'A minor pentatonic · Box 1, frets 5 to 8, over the Em-shape chord');
});

test('a note just past the edge of a box is not part of it', () => {
  // Box 1 of A minor stops at fret 7 on the G string; fret 9 belongs to Box 2.
  assert.equal(neck('A', 'minor', 1).cells[G][9].faded, true);
});

test('picking a CAGED shape lights only the notes the shape plays, everywhere it fits', () => {
  const lit = (key, shape) => neck(key, 'chord', shape).cells
    .map((string) => string.flatMap((cell, fret) => (cell && !cell.faded ? [fret] : [])).join('+') || 'x').join(' ');
  assert.equal(lit('E', 'D'), 'x x 2 4 5 4');
  assert.equal(lit('E', 'A'), 'x 7 9 9 9 7');
  assert.equal(lit('E', 'E'), '0+12 2+14 2+14 1+13 0+12 0+12');
});

test('captions for a CAGED shape, and for one that fits twice', () => {
  assert.equal(neck('E', 'chord', 'A').caption, 'E major chord · A shape, frets 7 to 9');
  assert.equal(neck('E', 'chord', 'E').caption, 'E major chord · E shape, frets 0 to 2 and 12 to 14');
  assert.equal(neck('E', 'major').caption, 'E major pentatonic');
});

test('marks show where each shape or box starts', () => {
  assert.deepEqual(neck('C', 'chord').marks, { 0: 'C', 3: 'A', 5: 'G', 8: 'E', 10: 'D', 12: 'C' });
  assert.deepEqual(neck('A', 'minor').marks, { 0: 4, 2: 5, 5: 1, 7: 2, 9: 3, 12: 4 });
});

test('one shape or box also comes with its tab', () => {
  assert.match(neck('E', 'chord', 'A').tab, /^e\|-7--\|$/m);
  assert.match(neck('A', 'minor', 1).tab, /^E\|-5--8-/m);
  assert.equal(neck('A', 'minor').tab, null);
});

test('one chord lights up its fingering and fades its other notes', () => {
  const { cells, windows, caption } = voicingModel({ name: 'C♯m', frets: 'x46654', fingers: 'x13421' });
  assert.deepEqual(cells[A][4], { note: 'C♯', interval: 'R', kind: 'root', faded: false, finger: '1' });
  assert.deepEqual(cells[4][5], { note: 'E', interval: '♭3', kind: 'chord', faded: false, finger: '2' });
  assert.deepEqual(cells[LOW_E][4], { note: 'G♯', interval: '5', kind: 'chord', faded: true }, 'the low E string is not played');
  assert.equal(cells[A][5], null);
  assert.equal(cells.flat().filter((cell) => cell && !cell.faded).length, 5);
  assert.deepEqual(windows, [[4, 6]]);
  assert.equal(caption, 'C♯m chord · Am shape, frets 4 to 6');
});

const B = { name: 'B', frets: 'x24442', fingers: 'x12341' };
const lit = ({ cells }, label) => cells.map((string) => string.flatMap((cell, fret) => (cell && !cell.faded ? [label ? cell[label] : fret] : [])).join('+') || 'x').join(' ');

test('a chord marks where all its shapes start, and which one the lesson uses', () => {
  const { marks, pick } = voicingModel(B);
  assert.deepEqual(marks, { 2: 'A', 4: 'G', 7: 'E', 9: 'D', 11: 'C' });
  assert.equal(pick, 'A');
  assert.deepEqual(voicingModel({ name: 'C♯m', frets: 'x46654', fingers: 'x13421' }).marks, { 4: 'Am', 9: 'Em', 11: 'Dm' });
});

test('another shape of a chord lights up with its own fingers', () => {
  const g = voicingModel(B, 'G');
  assert.deepEqual([lit(g), lit(g, 'finger')], ['7 6 4 4 4 7', '3 2 1 1 1 4']);
  assert.equal(g.title, 'B chord · G shape');
  // Open at the nut, barred an octave up.
  const e = voicingModel({ name: 'E', frets: 'x79997', fingers: 'x12341' }, 'E');
  assert.equal(lit(e), '0+12 2+14 2+14 1+13 0+12 0+12');
  assert.equal(lit(e, 'finger'), '0+1 2+3 3+4 1+2 0+1 0+1');
});

test('a chord with no shape picked shows its notes along the whole neck', () => {
  const { cells, windows, title } = voicingModel(B, 'all');
  assert.ok(cells.flat().every((cell) => !cell?.faded));
  assert.deepEqual(windows, []);
  assert.equal(title, 'B chord');
});

test('titles leave out the frets, which the neck shows anyway', () => {
  assert.equal(neck('E', 'major', 5).title, 'E major pentatonic · Box 5');
  assert.equal(neck('E', 'chord').title, 'E major chord');
  const over = (pick) => neckModel({ pc: pitchClass('E'), mode: 'major', pick, over: 'A' }).title;
  assert.equal(over(5), 'A over Box 5 · land on C♯ or E');
  assert.equal(over('all'), 'A · land on C♯ or E');
});

test('a chord over a box marks which of the box notes belong to it', () => {
  const { cells, caption, windows } = neckModel({ pc: pitchClass('E'), mode: 'major', pick: 5, over: 'C♯m' });
  const inBox = (kinds) => cells.map((string) => string.slice(6, 10)
    .flatMap((cell) => (cell && kinds.includes(cell.kind) ? [cell.note] : [])).join(' '));
  assert.deepEqual(inBox(['root', 'chord']), ['C♯', 'E', 'G♯', 'C♯ E', 'G♯', 'C♯']);
  assert.deepEqual(inBox(['extra']), ['B', 'F♯', 'B', '', 'F♯', 'B']);
  assert.deepEqual(cells[LOW_E][9], { note: 'C♯', interval: 'R', kind: 'root', faded: false });
  assert.equal(cells[LOW_E][12].faded, true, 'outside the box');
  assert.deepEqual(windows, [[6, 9]]);
  assert.equal(caption, 'C♯m over Box 5 · land on C♯, E or G♯');
});

test('chord notes that are not in the pentatonic are left out', () => {
  const over = (chord, pick = 5) => neckModel({ pc: pitchClass('E'), mode: 'major', pick, over: chord }).caption;
  assert.equal(over('A'), 'A over Box 5 · land on C♯ or E');
  assert.equal(over('B'), 'B over Box 5 · land on B or F♯');
  assert.equal(over('E', 'all'), 'E over E major pentatonic · land on E, G♯ or B');
});

test('a chord without a lesson shows its whole neck until a shape is picked, with tab for the shape', () => {
  assert.equal(voicingModel({ name: 'Em' }).pick, 'all');
  assert.equal(voicingModel({ name: 'Em' }).tab, null);
  assert.match(voicingModel({ name: 'Em' }, 'Am').tab, /^A\|-7-/m);
});

test('a chord with only one note in the pentatonic says just that one', () => {
  assert.equal(neckModel({ pc: pitchClass('E'), mode: 'major', pick: 5, over: 'D' }).title, 'D over Box 5 · land on F♯');
});

test('every chord the band can play has somewhere to land in the pentatonic that goes with it', () => {
  for (let pc = 0; pc < 12; pc++) {
    for (const minor of [false, true]) {
      for (const chord of progressionIn({ numbers: numbersFor(minor), minor }, pc).chords) {
        for (const mode of minor ? ['minor'] : ['major', 'minor']) {
          assert.match(neckModel({ pc, mode, pick: 'all', over: chord }).title, / · land on [A-G][♯♭]*(,? |$)/, `${chord} in ${pc} ${mode}`);
        }
      }
    }
  }
});

const onString = (model, string) => model.cells[string].flatMap((cell, fret) => (cell ? [`${fret} ${cell.note}`] : [])).join(', ');

test('the plain notes of a string, open to fret 15', () => {
  const low = stringsModel({ strings: [0], show: 'plain' });
  assert.equal(onString(low, 0), '0 E, 1 F, 3 G, 5 A, 7 B, 8 C, 10 D, 12 E, 13 F, 15 G');
  assert.equal(onString(low, 1), '', 'the other strings are empty');
  assert.equal(onString(stringsModel({ strings: [4], show: 'plain' }), 4), '0 B, 1 C, 3 D, 5 E, 6 F, 8 G, 10 A, 12 B, 13 C, 15 D');
  assert.ok(low.cells[0].filter(Boolean).every(({ kind }) => kind === 'chord'));
});

test('all the notes of a string, with the sharps told apart', () => {
  const { cells } = stringsModel({ strings: [1], show: 'all' });
  assert.equal(cells[1].map(({ note }) => note).join(' '), 'A A♯ B C C♯ D D♯ E F F♯ G G♯ A A♯ B C');
  assert.deepEqual([cells[1][0].kind, cells[1][1].kind], ['chord', 'extra']);
});

test('the strings are named, and one on its own has a tab up to fret 12', () => {
  const model = (...strings) => stringsModel({ strings, show: 'plain' });
  assert.equal(model(0).title, 'Low E string · plain notes');
  assert.equal(model(5).title, 'High e string · plain notes');
  assert.equal(model(0, 1).title, 'Low E and A strings · plain notes');
  assert.equal(model(1, 2, 3).title, 'A, D and G strings · plain notes');
  assert.equal(model(0, 1, 2, 3, 4, 5).title, 'All strings · plain notes');
  assert.match(model(0).tab, /^E\|-0--1--3--5--7--8--10--12--\|$/m);
  assert.equal(model(0, 1).tab, null);
});

test('tapping strings adds and removes them, but never leaves none', () => {
  assert.deepEqual(pickString([0], 1), [0, 1]);
  assert.deepEqual(pickString([1], 0), [0, 1], 'low to high');
  assert.deepEqual(pickString([0, 1], 0), [1]);
  assert.deepEqual(pickString([2], 2), [2]);
  assert.deepEqual(pickString([2], 'all'), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(pickString([0, 1, 2, 3, 4, 5], 3), [3], 'from all of them, just that one');
  assert.deepEqual(pickString([0, 1, 2, 3, 4, 5], 'all'), [0]);
});

test('a scale on one string, with the home note marked', () => {
  const inKey = (string, key, minor = false) => stringsModel({ strings: [string], show: 'key', pc: pitchClass(key), minor });
  const e = inKey(0, 'E');
  assert.equal(onString(e, 0), '0 E, 2 F♯, 4 G♯, 5 A, 7 B, 9 C♯, 11 D♯, 12 E, 14 F♯');
  assert.deepEqual(e.cells[0].flatMap((cell, fret) => (cell?.kind === 'root' ? [fret] : [])), [0, 12]);
  assert.equal(e.title, 'Low E string · E major');
  assert.match(e.tab, /^E\|-0--2--4--5--7--9--11--12--\|$/m);
  assert.equal(onString(inKey(1, 'E', true), 1), '0 A, 2 B, 3 C, 5 D, 7 E, 9 F♯, 10 G, 12 A, 14 B, 15 C');
});

test('a key uses its own names: flats in F, sharps in C sharp minor', () => {
  const names = (key, minor) => stringsModel({ strings: [2], show: 'key', pc: pitchClass(key), minor }).cells[2].filter(Boolean).slice(0, 7).map(({ note }) => note).join(' ');
  assert.equal(names('F', false), 'D E F G A B♭ C');
  assert.equal(names('C♯', true), 'D♯ E F♯ G♯ A B C♯');
  assert.equal(stringsModel({ strings: [2], show: 'key', pc: 1, minor: true }).title, 'D string · C♯ minor');
});

test('the plain notes are the C major scale', () => {
  const frets = (model) => model.cells.map((row) => row.map(Boolean));
  const strings = [0, 1, 2, 3, 4, 5];
  assert.deepEqual(frets(stringsModel({ strings, show: 'key', pc: 0, minor: false })), frets(stringsModel({ strings, show: 'plain' })));
});

test('a seventh on the neck shows its flat 7', () => {
  const e7 = voicingModel({ name: 'E7' }, 'E7');
  assert.equal(e7.title, 'E7 chord · E7 shape');
  assert.deepEqual([e7.cells[2][0].note, e7.cells[2][0].interval, e7.cells[2][0].faded], ['D', '♭7', false]);
  assert.match(e7.tab, /^D\|-0/m);
  assert.deepEqual(voicingModel({ name: 'C7' }, 'C7').windows, [[0, 3], [13, 15]]);
  assert.equal(neckModel({ pc: pitchClass('E'), mode: 'minor', pick: 1, over: 'E7' }).title, 'E7 over Box 1 · land on E, B or D');
});

test('two shapes of a chord side by side, each at its lowest place', () => {
  const c = shapesModel({ name: 'C', shapes: ['C', 'A'] });
  assert.equal(c.title, 'C chord · C and A shapes');
  assert.deepEqual(c.windows, [[0, 3], [3, 5]]);
  const lit = c.cells.map((string) => string.flatMap((cell, fret) => (cell && !cell.faded ? [fret] : [])));
  assert.deepEqual(lit, [[], [3], [2, 5], [0, 5], [1, 5], [0, 3]]);
  assert.equal(c.cells[1][3].finger, undefined, 'two shapes use different fingers for it');
  assert.deepEqual(shapesModel({ name: 'F', shapes: ['C', 'A'] }).windows, [[5, 8], [8, 10]]);
});

test('one shape on its own says which fingers to use', () => {
  const a = shapesModel({ name: 'C', shapes: ['A'] });
  assert.equal(a.title, 'C chord · A shape');
  assert.deepEqual([a.cells[1][3].finger, a.cells[2][5].finger], ['1', '2']);
});

test('the tab of two shapes names each one', () => {
  assert.equal(shapesModel({ name: 'C', shapes: ['C', 'A'] }).tab.split('\n')[0], '   C shape  A shape');
});

test('two boxes joined: three notes on every string', () => {
  const both = neckModel({ pc: pitchClass('C'), mode: 'major', pick: [4, 5] });
  assert.equal(both.title, 'C major pentatonic · Boxes 4 and 5');
  assert.deepEqual(both.windows, [[0, 3], [2, 5]]);
  const lit = both.cells.map((string) => string.flatMap((cell, fret) => (cell && !cell.faded ? [fret] : [])));
  assert.deepEqual(lit, [[0, 3, 5], [0, 3, 5], [0, 2, 5], [0, 2, 5], [1, 3, 5], [0, 3, 5]]);
  assert.match(both.tab, /^E\|-0-3-5-/m);
  assert.equal(neckModel({ pc: pitchClass('C'), mode: 'major', pick: [4, 5], over: 'F' }).title, 'F over Boxes 4 and 5 · land on A or C');
});
