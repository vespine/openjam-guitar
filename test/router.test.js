import test from 'node:test';
import assert from 'node:assert/strict';
import { viewFromHash } from '../app/router.js';

test('each view has its own hash', () => {
  for (const view of ['today', 'jam', 'notes', 'log', 'library']) {
    assert.equal(viewFromHash('#' + view), view);
  }
});

test('an empty or unknown hash opens Today', () => {
  for (const hash of ['', '#', '#nope', '#constructor']) {
    assert.equal(viewFromHash(hash), 'today');
  }
});
