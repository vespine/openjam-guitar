// The chords the band can play in a jam, one bar each.
// A progression is { numbers, minor }. The numbers count up the key's scale: 4 is the chord on its fourth note.

import { chordFamily, keyName, minorFamily, scale } from '../theory/keys.js';

export const PROGRESSIONS = [
  { id: 'rock', name: 'Rock', numbers: [1, 4, 5, 1], minor: false },
  { id: 'pop', name: 'Pop', numbers: [1, 5, 6, 4], minor: false },
  { id: 'blues', name: 'Blues', numbers: [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5], minor: false },
  { id: 'minor', name: 'Minor', numbers: [1, 6, 7, 1], minor: true },
];

/** More to start your own from. */
export const COMMON = [
  { name: 'Fifties', numbers: [1, 6, 4, 5], minor: false },
  { name: 'Emotional pop', numbers: [6, 4, 1, 5], minor: false },
  { name: 'Folk', numbers: [1, 4, 1, 5], minor: false },
  { name: 'Classic rock', numbers: [1, 7, 4, 1], minor: false },
  { name: 'Jazz turnaround', numbers: [2, 5, 1, 1], minor: false },
  { name: 'Canon', numbers: [1, 5, 6, 3, 4, 1, 4, 5], minor: false },
  { name: 'Quick-change blues', numbers: [1, 4, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5], minor: false },
  { name: 'Minor rock', numbers: [1, 7, 6, 7], minor: true },
];

export const BARS = [4, 8, 12];

/** The chords there are to choose from. A minor key's 2 is diminished, which the band doesn't play. */
export const numbersFor = (minor) => (minor ? [1, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5, 6, 7]);

/** A major key's own 7 is diminished too, so there it's the flat 7 that rock uses. */
const numberName = (number, minor) => (number === 7 && !minor ? '♭7' : String(number));

/** A progression in the key on a pitch class: { key, chords, numbers }, with the numbers as text. */
export function progressionIn({ numbers, minor }, pc) {
  const root = keyName(pc, minor ? 'minor' : 'major');
  const family = minor ? minorFamily(root) : [...chordFamily(root), scale(root, 'minor')[6]];
  return {
    key: root + (minor ? 'm' : ''),
    chords: numbers.map((number) => family[number - 1]),
    numbers: numbers.map((number) => numberName(number, minor)),
  };
}

/** Repeats a progression to fill more bars, or keeps the start of it. */
export function withBars({ numbers, minor }, bars) {
  return { numbers: Array.from({ length: bars }, (_, i) => numbers[i % numbers.length]), minor };
}

/** The same numbers in a major or minor key. Where there is no 2, a 4 does the same job. */
export function withScale({ numbers }, minor) {
  return { numbers: numbers.map((number) => (numbersFor(minor).includes(number) ? number : 4)), minor };
}

export function isProgression(value) {
  return typeof value?.minor === 'boolean' && Array.isArray(value.numbers) && BARS.includes(value.numbers.length)
    && value.numbers.every((number) => numbersFor(value.minor).includes(number));
}
