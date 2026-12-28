import test from 'node:test';
import assert from 'node:assert/strict';
import { KeepAwake } from '../app/awake.js';

function screen() {
  const locks = [];
  const request = async () => {
    const lock = { released: false, release: async () => { lock.released = true; } };
    locks.push(lock);
    return lock;
  };
  return { request, held: () => locks.filter((lock) => !lock.released).length, locks };
}
const settle = () => new Promise((resolve) => setTimeout(resolve));

test('the screen stays on until everything has stopped', async () => {
  const { request, held } = screen();
  const awake = new KeepAwake(request);
  awake.set('timer', true);
  awake.set('pulse', true);
  await settle();
  assert.equal(held(), 1);
  awake.set('timer', false);
  await settle();
  assert.equal(held(), 1);
  awake.set('pulse', false);
  await settle();
  assert.equal(held(), 0);
});

test('stopping straight after starting leaves nothing held', async () => {
  const { request, held } = screen();
  const awake = new KeepAwake(request);
  awake.set('timer', true);
  awake.set('timer', false);
  await settle();
  assert.equal(held(), 0);
});

test('it is asked for again after the browser drops it, but only while needed', async () => {
  const { request, held, locks } = screen();
  const awake = new KeepAwake(request);
  awake.set('timer', true);
  await settle();
  locks[0].released = true; // what browsers do when you switch to another app
  awake.update();
  await settle();
  assert.equal(held(), 1);
});

test('a refusal, such as on low battery, is not an error', async () => {
  const awake = new KeepAwake(async () => { throw new Error('refused'); });
  awake.set('timer', true);
  await settle();
});
