// The chords the band can play in a jam, one bar each.

import { chordFamily, keyName, minorFamily } from '../theory/keys.js';

/** `numbers` count up the key's scale: 4 is the chord on its fourth note. */
export const PROGRESSIONS = [
  { id: 'rock', name: 'Rock', numbers: [1, 4, 5, 1] },
  { id: 'pop', name: 'Pop', numbers: [1, 5, 6, 4] },
  { id: 'blues', name: 'Blues', numbers: [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5] },
  { id: 'minor', name: 'Minor', numbers: [1, 6, 7, 1], minor: true },
];

/** A progression by its place in the list, in the key on a pitch class: { key, chords, numbers }. */
export function progressionIn(index, pc) {
  const { numbers, minor = false } = PROGRESSIONS[index];
  const root = keyName(pc, minor ? 'minor' : 'major');
  const family = minor ? minorFamily(root) : chordFamily(root);
  return { key: root + (minor ? 'm' : ''), chords: numbers.map((number) => family[number - 1]), numbers };
}
