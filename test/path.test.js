import test from 'node:test';
import assert from 'node:assert/strict';
import { chosenSession, lastModuleFirst, nextSession } from '../app/path.js';

const lessons = ['e1', 'e2', 'e3', 'e4', 'a1', 'a2'].map((id) => ({ id, drill: { startBpm: 60 } }));

// Plays through a list like 'e1 e2+' where + means "play it again" and * means it was a review.
const history = (text, bpm = 70) => text.split(' ').filter(Boolean).map((entry, i) => ({
  ts: i, lesson: entry.slice(0, 2), bpm, repeat: entry.endsWith('+'), review: entry.endsWith('*'),
}));
const next = (text) => {
  const { lesson, review } = nextSession(lessons, history(text));
  return lesson.id + (review ? '*' : '');
};

test('lessons come in order', () => {
  assert.equal(next(''), 'e1');
  assert.equal(next('e1'), 'e2');
  assert.equal(next('e1 e2'), 'e3');
});

test('every fourth session is a review of the lesson left longest', () => {
  assert.equal(next('e1 e2 e3'), 'e1*');
  assert.equal(next('e1 e2 e3 e1*'), 'e4');
  assert.equal(next('e1 e2 e3 e1* e4 a1 a2'), 'e2*');
});

test('a lesson that needs another go comes back until it is done', () => {
  assert.equal(next('e1+'), 'e1');
  assert.equal(next('e1+ e1+ e1+'), 'e1', 'nothing is finished yet, so there is nothing to review');
  assert.equal(next('e1+ e1'), 'e2');
});

test('the lesson you just played is never the review', () => {
  assert.equal(next('e1+ e1+ e1'), 'e2');
});

test('a lesson played early from the Library is not repeated', () => {
  assert.equal(next('e2'), 'e1');
  assert.equal(next('e2 e1'), 'e3');
});

test('when every lesson is done, reviews carry on', () => {
  assert.equal(next('e1 e2 e3 e4 a1 a2'), 'e1*');
  assert.equal(next('e1 e2 e3 e4 a1 a2 e1*'), 'e2*');
});

test('sessions from other modules or without a lesson do not count', () => {
  const others = [{ ts: 1, lesson: 'zz' }, { ts: 2 }, { ts: 3 }];
  assert.equal(nextSession(lessons, others).lesson.id, 'e1');
});

test('order is by date, however the log is sorted', () => {
  assert.equal(nextSession(lessons, history('e1 e2 e3').reverse()).lesson.id, 'e1');
});

test('tempo: the start tempo, then where you left off, then 5 more for a review', () => {
  assert.equal(nextSession(lessons, []).bpm, 60);
  assert.equal(nextSession(lessons, history('e1+', 66)).bpm, 66);
  assert.equal(nextSession(lessons, history('e1 e2 e3', 72)).bpm, 77);
  const noTempo = history('e1 e2 e3').map((s) => ({ ...s, bpm: null }));
  assert.equal(nextSession(lessons, noTempo).bpm, 65);
  assert.equal(nextSession(lessons, history('e1 e2 e3', 259)).bpm, 260);
});

test('a lesson chosen in the Library is a review if you have done it before', () => {
  assert.equal(chosenSession(lessons[0], history('e1')).review, true);
  assert.equal(chosenSession(lessons[1], history('e1')).review, false);
  assert.equal(chosenSession(lessons[0], history('e1+')).review, false);
});

test('the next lesson comes from the module you played last, but a review does not change that', () => {
  const lists = [['a1', 'a2'], ['n1', 'n2']].map((ids) => ids.map((id) => ({ id })));
  const order = (sessions) => lastModuleFirst(lists, sessions).map(({ id }) => id).join(' ');
  assert.equal(order([]), 'a1 a2 n1 n2');
  assert.equal(order([{ ts: 1, lesson: 'a1' }, { ts: 2, lesson: 'n1' }]), 'n1 n2 a1 a2');
  assert.equal(order([{ ts: 2, lesson: 'n1' }, { ts: 1, lesson: 'a1' }]), 'n1 n2 a1 a2');
  assert.equal(order([{ ts: 1, lesson: 'n1' }, { ts: 2, lesson: 'a1', review: true }]), 'n1 n2 a1 a2');
});
