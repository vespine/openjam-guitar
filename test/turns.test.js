import test from 'node:test';
import assert from 'node:assert/strict';
import { takeTurn } from '../app/turns.js';

test('whoever starts playing stops the other, and never itself', () => {
  const stopped = [];
  const lesson = () => stopped.push('lesson');
  const jam = () => stopped.push('jam');
  takeTurn(lesson);
  takeTurn(lesson);
  assert.deepEqual(stopped, []);
  takeTurn(jam);
  assert.deepEqual(stopped, ['lesson']);
  takeTurn(lesson);
  assert.deepEqual(stopped, ['lesson', 'jam']);
});
