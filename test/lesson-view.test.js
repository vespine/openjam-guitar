import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lessonNeck, lessonTab } from '../app/lessons.js';

const lesson = (id) => JSON.parse(readFileSync(join(import.meta.dirname, `../modules/jam/lessons/${id}.json`), 'utf8'));

test('a lesson with chords shows them as tab', () => {
  assert.equal(lessonTab(lesson('jam-e-1')).split('\n')[0], '   E  A  B  C♯m');
  assert.match(lessonTab(lesson('jam-e-1')), /^E\|-0--x--x--x----\|$/m);
});

test('a lesson with a box shows the box', () => {
  assert.match(lessonNeck(lesson('jam-e-3')).caption, /^E major pentatonic · Box 5, frets 6 to 9/);
  assert.match(lessonTab(lesson('jam-e-3')), /^E\|-7--9--/m);
});
