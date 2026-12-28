import test from 'node:test';
import assert from 'node:assert/strict';
import { SessionTimer, clock } from './timer.js';

function setup() {
  let seconds = 100;
  const timer = new SessionTimer({ now: () => seconds * 1000 });
  return { timer, wait: (s) => { seconds += s; } };
}

test('a session is 3 minutes of drill, 5 of focus and 2 of applying it', () => {
  const { timer } = setup();
  assert.deepEqual(timer.parts.map((p) => p.seconds), [180, 300, 120]);
  assert.deepEqual(timer.state(), { status: 'ready', part: 0, elapsed: 0, remaining: 180, progress: [0, 0, 0] });
});

test('parts follow each other', () => {
  const { timer, wait } = setup();
  timer.start();
  wait(90);
  assert.deepEqual(timer.state(), { status: 'running', part: 0, elapsed: 90, remaining: 90, progress: [0.5, 0, 0] });
  wait(90);
  assert.deepEqual(timer.state(), { status: 'running', part: 1, elapsed: 0, remaining: 300, progress: [1, 0, 0] });
});

test('time is right even if the screen was off for several parts', () => {
  const { timer, wait } = setup();
  timer.start();
  wait(540);
  assert.equal(timer.state().part, 2);
  assert.equal(timer.state().remaining, 60);
});

test('pausing stops the clock', () => {
  const { timer, wait } = setup();
  timer.start();
  wait(30);
  timer.pause();
  wait(1000);
  assert.equal(timer.state().status, 'paused');
  assert.equal(timer.state().remaining, 150);
  timer.start();
  wait(10);
  assert.equal(timer.state().remaining, 140);
});

test('next jumps to the start of the next part, running or paused', () => {
  const { timer, wait } = setup();
  timer.start();
  wait(30);
  timer.next();
  assert.deepEqual([timer.state().part, timer.state().remaining, timer.state().status], [1, 300, 'running']);
  timer.pause();
  timer.next();
  assert.deepEqual([timer.state().part, timer.state().remaining, timer.state().status], [2, 120, 'paused']);
});

test('it finishes, and starting again begins a new session', () => {
  const { timer, wait } = setup();
  timer.start();
  wait(700);
  assert.deepEqual(timer.state(), { status: 'done', part: 2, elapsed: 120, remaining: 0, progress: [1, 1, 1] });
  timer.start();
  assert.equal(timer.state().remaining, 180);
  timer.reset();
  assert.equal(timer.state().status, 'ready');
});

test('clock text rounds up, so 0:00 means finished', () => {
  assert.deepEqual([180, 59.2, 0.1, 0].map(clock), ['3:00', '1:00', '0:01', '0:00']);
});
