import test from 'node:test';
import assert from 'node:assert/strict';
import { Follow } from '../app/follow.js';

const playing = (chord, following = true) => {
  const follow = new Follow(following);
  follow.play(chord);
  return follow;
};

test('following shows each chord as the band plays it, and the key when it stops', () => {
  const follow = new Follow(true);
  assert.equal(follow.shown, null);
  follow.play('E');
  assert.equal(follow.shown, 'E');
  follow.play('B');
  assert.equal(follow.shown, 'B');
  follow.play(null);
  assert.equal(follow.shown, null);
});

test('staying on the key ignores the band', () => {
  assert.equal(playing('B', false).shown, null);
});

test('tapping a chord holds it while the band moves on, until you follow again', () => {
  const follow = playing('E');
  follow.tap('A');
  follow.play('B');
  assert.deepEqual([follow.shown, follow.mode], ['A', 'held']);
  follow.choose('follow');
  assert.deepEqual([follow.shown, follow.mode], ['B', 'follow']);
});

test('tapping the chord it is on holds it there', () => {
  const follow = playing('E');
  follow.tap('E');
  follow.play('B');
  assert.equal(follow.shown, 'E');
});

test('tapping a held chord again goes back to what you had before', () => {
  for (const [following, mode, shown] of [[true, 'follow', 'E'], [false, 'key', null]]) {
    const follow = playing('E', following);
    follow.tap('A');
    follow.tap('A');
    assert.deepEqual([follow.mode, follow.shown], [mode, shown]);
  }
});

test('holding keeps the chord on show, and does nothing on the key', () => {
  const follow = playing('E');
  follow.hold();
  follow.play('B');
  assert.equal(follow.shown, 'E');
  const key = playing('E', false);
  key.hold();
  assert.equal(key.mode, 'key');
});

test('choosing the key lets go of a held chord', () => {
  const follow = playing('E');
  follow.tap('A');
  follow.choose('key');
  assert.deepEqual([follow.shown, follow.mode, follow.following], [null, 'key', false]);
});
