import test from 'node:test';
import assert from 'node:assert/strict';
import { pageAt, minutes, stepAt } from '../app/steps.js';

test('which step you should be on, by time into Focus', () => {
  const steps = [60, 60, 90, 90].map((seconds) => ({ text: '', seconds }));
  assert.deepEqual([0, 59.9, 60, 119, 120, 209, 210, 299, 300].map((s) => stepAt(steps, s)), [0, 0, 1, 1, 2, 2, 3, 3, 3]);
});

test('step lengths in words', () => {
  assert.deepEqual([30, 60, 90, 120, 150].map(minutes), ['30 seconds', '1 min', '1½ min', '2 min', '2½ min']);
});

test('the page of a lesson for a moment in the session', () => {
  const steps = [{ seconds: 60 }, { seconds: 240 }];
  const pages = [[0, 100], [1, 0], [1, 59], [1, 60], [2, 3]].map(([part, elapsed]) => pageAt(steps, { part, elapsed }));
  assert.deepEqual(pages, ['drill', 'step-0', 'step-0', 'step-1', 'apply']);
});
