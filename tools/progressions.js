// The chords the band can play in a jam, one bar each.
// A progression is { numbers, minor }. The numbers count up the key's scale: 4 is the chord on its fourth note.
// Bars marked in `sevenths`, a list as long as the numbers, play a seventh: E7 instead of E. Without the list, none do.
// 'V' is the major 5 that a minor key can borrow, next to its own minor 5.

import { chordFamily, keyName, majorFive, minorFamily, scale } from '../theory/keys.js';

export const PROGRESSIONS = [
  { id: 'rock', name: 'Rock', numbers: [1, 4, 5, 1], minor: false },
  { id: 'pop', name: 'Pop', numbers: [1, 5, 6, 4], minor: false },
  { id: 'blues', name: 'Blues', numbers: [1, 1, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5], minor: false, sevenths: Array(12).fill(true) },
  { id: 'minor', name: 'Minor', numbers: [1, 6, 7, 1], minor: true },
];

/** More to start your own from. */
export const COMMON = [
  { name: 'Fifties', numbers: [1, 6, 4, 5], minor: false },
  { name: 'Emotional pop', numbers: [6, 4, 1, 5], minor: false },
  { name: 'Folk', numbers: [1, 4, 1, 5], minor: false },
  { name: 'Classic rock', numbers: [1, 7, 4, 1], minor: false },
  { name: 'Jazz turnaround', numbers: [2, 5, 1, 1], minor: false, sevenths: [true, true, false, false] },
  { name: 'Canon', numbers: [1, 5, 6, 3, 4, 1, 4, 5], minor: false },
  { name: 'Quick-change blues', numbers: [1, 4, 1, 1, 4, 4, 1, 1, 5, 4, 1, 5], minor: false, sevenths: Array(12).fill(true) },
  { name: 'Minor rock', numbers: [1, 7, 6, 7], minor: true },
];

export const BARS = [4, 8, 12];

/** The chords there are to choose from. A minor key's 2 is diminished, which the band doesn't play. */
export const numbersFor = (minor) => (minor ? [1, 3, 4, 5, 'V', 6, 7] : [1, 2, 3, 4, 5, 6, 7]);

/** A major key's own 7 is diminished too, so there it's the flat 7 that rock uses. */
const numberName = (number, minor) => (number === 'V' ? '5' : number === 7 && !minor ? '♭7' : String(number));

/** A progression in the key on a pitch class: { key, chords, numbers }, with the numbers as text. */
export function progressionIn({ numbers, minor, sevenths = [] }, pc) {
  const root = keyName(pc, minor ? 'minor' : 'major');
  const family = minor ? minorFamily(root) : [...chordFamily(root), scale(root, 'minor')[6]];
  return {
    key: root + (minor ? 'm' : ''),
    chords: numbers.map((number, i) => (number === 'V' ? majorFive(root) : family[number - 1]) + (sevenths[i] ? '7' : '')),
    numbers: numbers.map((number) => numberName(number, minor)),
  };
}

/** Repeats a progression to fill more bars, or keeps the start of it. */
export function withBars({ numbers, minor, sevenths }, bars) {
  const fill = (list) => Array.from({ length: bars }, (_, i) => list[i % list.length]);
  return { numbers: fill(numbers), minor, ...(sevenths && { sevenths: fill(sevenths) }) };
}

/** The same numbers in a major or minor key. Where there is no 2, a 4 does the same job. A major key's 5 is major already. */
export function withScale({ numbers, sevenths }, minor) {
  const swaps = { 2: 4, V: 5 };
  return { numbers: numbers.map((number) => (numbersFor(minor).includes(number) ? number : swaps[number])), minor, ...(sevenths && { sevenths }) };
}

export function isProgression(value) {
  return typeof value?.minor === 'boolean' && Array.isArray(value.numbers) && BARS.includes(value.numbers.length)
    && value.numbers.every((number) => numbersFor(value.minor).includes(number))
    && (value.sevenths === undefined || (Array.isArray(value.sevenths)
      && value.sevenths.length === value.numbers.length && value.sevenths.every((each) => typeof each === 'boolean')));
}
