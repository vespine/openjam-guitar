import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chordShape, fretRange, isVoicing, nearestShape, openChord, parseFrets, shapeOf, shapesOf, shapeVoicing, shapeWindows } from './caged.js';
import { canFinger } from '../scripts/validate-lessons.js';
import { chordFamily, keyName } from './keys.js';
import { pitchClass } from './notes.js';

const text = (frets) => frets.join('');

test('open chords', () => {
  const known = {
    C: 'x32010', A: 'x02220', G: '320003', E: '022100', D: 'xx0232', Am: 'x02210', Em: '022000', Dm: 'xx0231',
  };
  for (const [name, frets] of Object.entries(known)) assert.equal(text(openChord(name)), frets, name);
  assert.equal(openChord('F♯m'), null);
});

test('CAGED shapes moved up the neck', () => {
  assert.equal(text(chordShape('E', 'F')), '133211');
  assert.equal(text(chordShape('E', 'A')), '577655');
  assert.equal(text(chordShape('A', 'C')), 'x35553');
  assert.equal(text(chordShape('A', 'E')), 'x79997');
  assert.equal(text(chordShape('E', 'F♯m')), '244222');
  assert.equal(text(chordShape('A', 'C♯m')), 'x46654');
  assert.equal(text(chordShape('D', 'F♯m')), 'xx4675');
  assert.equal(text(chordShape('G', 'C')), '875558');
  assert.deepEqual(chordShape('D', 'C'), ['x', 'x', 10, 12, 13, 12]);
});

test('a shape at its home chord is the open chord', () => {
  for (const shape of ['C', 'A', 'G', 'E', 'D']) assert.deepEqual(chordShape(shape, shape), openChord(shape));
});

test('there is no minor C or G shape', () => {
  assert.equal(chordShape('C', 'Cm'), null);
  assert.equal(chordShape('G', 'Gm'), null);
});

test('the five shapes of C cover the neck in C A G E D order', () => {
  const first = (shape) => shapeWindows(shape, 'C')[0];
  assert.deepEqual(['C', 'A', 'G', 'E', 'D'].map(first), [[0, 3], [3, 5], [5, 8], [8, 10], [10, 13]]);
});

test('a shape that fits twice is shown twice', () => {
  assert.deepEqual(shapeWindows('E', 'E'), [[0, 2], [12, 14]]);
  assert.deepEqual(shapeWindows('C', 'C'), [[0, 3], [12, 15]]);
});

test('every shape in every key makes the right chord, inside its window', () => {
  for (let pc = 0; pc < 12; pc++) {
    for (const shape of ['C', 'A', 'G', 'E', 'D']) {
      const key = keyName(pc, 'major');
      const frets = chordShape(shape, key);
      assert.ok(isVoicing(frets, key), `${shape} shape of ${key}: ${frets}`);
      const played = frets.filter((fret) => fret !== 'x');
      assert.deepEqual(shapeWindows(shape, key)[0], [Math.min(...played), Math.max(...played)], `${shape} ${key}`);
    }
  }
});

test('wrong notes, missing notes and wrong bass notes are caught', () => {
  assert.ok(isVoicing([...'022100'].map(Number), 'E'));
  assert.ok(!isVoicing([...'022000'].map(Number), 'E'));
  assert.ok(!isVoicing(['x', 'x', 'x', 'x', 0, 0], 'E'));
  assert.ok(!isVoicing([0, 'x', 0, 2, 3, 2], 'D'));
});

test('the chords in the prototype lessons are all correct', () => {
  const html = readFileSync(join(import.meta.dirname, '../reference/ten-minute-guitar.html'), 'utf8');
  const source = html.match(/const JAMKEYS=(\[[^]*?\n\]);/)[1];
  const keys = new Function(`return ${source}`)();
  assert.equal(keys.length, 5);
  for (const key of keys) {
    assert.equal(key.r, pitchClass(key.k));
    assert.deepEqual(key.ch, chordFamily(key.k));
    const bigFour = [0, 3, 4, 5].map((i) => key.ch[i]);
    bigFour.forEach((name, i) => {
      assert.ok(isVoicing(key.op[i], name), `open ${name}: ${key.op[i]}`);
      assert.ok(isVoicing(key.zn[i], name), `zone ${name}: ${key.zn[i]}`);
    });
    const [low, high] = key.zt.match(/\d+/g).map(Number);
    const played = key.zn.flat().filter((fret) => fret !== 'x');
    assert.deepEqual([Math.min(...played), Math.max(...played)], [low, high], `${key.k} zone`);
  }
});

test('frets written as text', () => {
  assert.deepEqual(parseFrets('x02220'), ['x', 0, 2, 2, 2, 0]);
  assert.deepEqual(parseFrets('x x 10 12 13 12'), ['x', 'x', 10, 12, 13, 12]);
});

test('the shape of a chord nearest to some frets, so chords stay in one part of the neck', () => {
  // The zone around frets 7 to 9 in E.
  assert.equal(nearestShape('E', [7, 9]), 'A');
  assert.equal(nearestShape('B', [7, 9]), 'E');
  assert.equal(nearestShape('A', [7, 9]), 'D');
  assert.equal(nearestShape('C♯m', [4, 6]), 'Am');
  assert.equal(nearestShape('A', [0, 2]), 'A');
});

test('the nearest shape to one of a chord\'s own shapes is that shape', () => {
  for (const name of ['E', 'B♭', 'F♯', 'Am', 'C♯m']) {
    for (const shape of shapesOf(name)) {
      for (const window of shapeWindows(shape, name)) assert.equal(nearestShape(name, window), shape, `${name} ${shape}`);
    }
  }
});

test('open sevenths', () => {
  const known = {
    C7: 'x32310', A7: 'x02020', G7: '320001', E7: '020100', D7: 'xx0212', Am7: 'x02010', Em7: '020000', Dm7: 'xx0211',
  };
  for (const [name, frets] of Object.entries(known)) assert.equal(text(openChord(name)), frets, name);
});

test('seventh shapes moved up the neck', () => {
  assert.equal(text(chordShape('E', 'A7')), '575655');
  assert.equal(text(chordShape('A', 'B7')), 'x24242');
  assert.equal(text(chordShape('E', 'Bm7')), '797777');
  assert.equal(text(chordShape('C', 'D7')), 'x5453x', 'without the high e string, which no finger could reach');
  assert.deepEqual([shapesOf('A7'), shapesOf('Am7')], [['C7', 'A7', 'G7', 'E7', 'D7'], ['Am7', 'Em7', 'Dm7']]);
  assert.equal(nearestShape('A7', [5, 7]), 'E7');
});

test('every shape of every seventh, low and high, plays the right notes inside its window', () => {
  for (let pc = 0; pc < 12; pc++) {
    for (const name of [`${keyName(pc, 'major')}7`, `${keyName(pc, 'minor')}m7`]) {
      for (const shape of shapesOf(name)) {
        shapeWindows(shape, name).forEach((window, i) => {
          const { frets, fingers } = shapeVoicing(shape, name, 12 * i);
          assert.ok(isVoicing(frets, name), `${name} ${shape} ${frets}`);
          assert.ok(canFinger(frets, fingers), `${name} ${shape} ${frets} ${fingers}`);
          assert.deepEqual(fretRange(frets), window, `${name} ${shape}`);
        });
      }
    }
  }
});

test('a seventh may leave out its fifth, but never the note that makes it a seventh', () => {
  assert.ok(isVoicing(parseFrets('x32310'), 'C7'));
  assert.ok(!isVoicing(parseFrets('x32010'), 'C7'));
  assert.ok(!isVoicing(parseFrets('x32310'), 'C'));
});

test('a shape with some strings left out is still that shape', () => {
  assert.equal(shapeOf('x3201x', 'C'), 'C');
  assert.equal(shapeOf('x8756x', 'F'), 'C');
  assert.equal(shapeOf('x3555x', 'C'), 'A');
  assert.equal(shapeOf('x 10 9 7 8 x', 'G'), 'C');
});
