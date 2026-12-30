import test from 'node:test';
import assert from 'node:assert/strict';
import { drillSteps, minutes, pageAt, stepAt, strumBeats } from '../app/steps.js';

test('which step you should be on, by time into Focus', () => {
  const steps = [60, 60, 90, 90].map((seconds) => ({ text: '', seconds }));
  assert.deepEqual([0, 59.9, 60, 119, 120, 209, 210, 299, 300].map((s) => stepAt(steps, s)), [0, 0, 1, 1, 2, 2, 3, 3, 3]);
});

test('step lengths in words', () => {
  assert.deepEqual([30, 60, 90, 120, 150].map(minutes), ['30 seconds', '1 min', '1½ min', '2 min', '2½ min']);
});

test('the page of a lesson for a moment in the session', () => {
  const lesson = { drill: { steps: [{ seconds: 60 }, { seconds: 120 }] }, steps: [{ seconds: 60 }, { seconds: 240 }] };
  const pages = [[0, 0], [0, 100], [1, 0], [1, 59], [1, 60], [2, 3]].map(([part, elapsed]) => pageAt(lesson, { part, elapsed }));
  assert.deepEqual(pages, ['drill-0', 'drill-1', 'step-0', 'step-0', 'step-1', 'apply']);
});

test('a drill is one job for all 3 minutes, or several shorter ones', () => {
  const band = { sound: 'drums' };
  assert.deepEqual(drillSteps({ drill: { text: 'Strum.', startBpm: 60, band } }), [{ text: 'Strum.', band, seconds: 180 }]);
  const steps = [{ text: 'Pick.', seconds: 60 }, { text: 'Strum.', seconds: 120 }];
  assert.equal(drillSteps({ drill: { startBpm: 60, steps } }), steps);
});

test('a strumming pattern, beat by beat', () => {
  assert.deepEqual(strumBeats('D-DU-UDU'), [
    ['1', 'down'], ['and', null], ['2', 'down'], ['and', 'up'], ['3', null], ['and', 'up'], ['4', 'down'], ['and', 'up']]);
  assert.deepEqual(strumBeats('L-H-----').slice(0, 3), [['1', 'thick'], ['and', null], ['2', 'thin']]);
});
