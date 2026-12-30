// Keys, scales and the chords that belong to them.

import { noteAbove } from './notes.js';

const KEY_NAMES = {
  major: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
  minor: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'],
};
const SCALE_STEPS = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
const FAMILY = ['', 'm', 'm', '', '', 'm'];
const MINOR_FAMILY = ['m', '°', '', 'm', 'm', '', ''];

/** The usual name for the key on a pitch class: D♭ major, but C♯ minor. */
export function keyName(pc, mode) {
  return KEY_NAMES[mode][pc];
}

export function scale(root, mode) {
  return SCALE_STEPS[mode].map((step) => noteAbove(root, step));
}

/** I, ii, iii, IV, V and vi of a major key. */
export function chordFamily(root) {
  return FAMILY.map((quality, i) => scale(root, 'major')[i] + quality);
}

/** i, ii°, III, iv, v, VI and VII of a natural minor key. */
export function minorFamily(root) {
  return MINOR_FAMILY.map((quality, i) => scale(root, 'minor')[i] + quality);
}

/** The chords to play in a key, 'G' or 'Em': [{ number, name }]. A minor key's 2 is diminished, so it's left out. */
export function keyChords(key) {
  const { root, minor } = parseChord(key);
  const family = minor ? minorFamily(root) : chordFamily(root);
  return family.map((name, i) => ({ number: i + 1, name })).filter(({ name }) => !name.endsWith('°'));
}

/** The major chord on the 5 of a key. A minor key often borrows it, because it pulls harder back home. */
export function majorFive(key) {
  return scale(parseChord(key).root, 'major')[4];
}

/** Splits a chord name: 'C♯m7' is { root: 'C♯', minor: true, seventh: true }. A seventh adds the flat 7 to a major or minor chord. */
export function parseChord(name) {
  const match = /^([A-G][♯♭]?)(m?)(7?)$/.exec(name);
  if (!match) throw new RangeError(`Not a chord we know: ${name}`);
  return { root: match[1], minor: match[2] === 'm', seventh: match[3] === '7' };
}

export function chordNotes(name) {
  const { root, minor, seventh } = parseChord(name);
  return [0, minor ? 3 : 4, 7, ...(seventh ? [10] : [])].map((step) => noteAbove(root, step));
}
