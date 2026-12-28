import test from 'node:test';
import assert from 'node:assert/strict';
import { countThisWeek, dayOf } from '../app/dates.js';

test('days are written in local time', () => {
  assert.equal(dayOf(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('the week runs from Monday to Sunday, across a new year', () => {
  const sessions = ['2026-12-27', '2026-12-28', '2026-12-31', '2027-01-03', '2027-01-04'].map((day) => ({ day }));
  assert.equal(countThisWeek(sessions, new Date(2026, 11, 28)), 3);
  assert.equal(countThisWeek(sessions, new Date(2027, 0, 3, 23)), 3);
  assert.equal(countThisWeek(sessions, new Date(2027, 0, 4)), 1);
});
