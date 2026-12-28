// Open chords, and the same five shapes (C A G E D) moved up the neck.
// Chord frets are listed from low E to high e; 'x' is a string you don't play.

import { chordNotes, parseChord } from './keys.js';
import { LAST_FRET, pitchAt, pitchClass } from './notes.js';

export const SHAPES = ['C', 'A', 'G', 'E', 'D'];

const x = 'x';
const OPEN_CHORDS = {
  C: [x, 3, 2, 0, 1, 0], A: [x, 0, 2, 2, 2, 0], G: [3, 2, 0, 0, 0, 3], E: [0, 2, 2, 1, 0, 0], D: [x, x, 0, 2, 3, 2],
  Am: [x, 0, 2, 2, 1, 0], Em: [0, 2, 2, 0, 0, 0], Dm: [x, x, 0, 2, 3, 1],
};
// Which finger goes where, as in lesson files. An open shape needs no barre, so it's fingered differently.
const MINOR_FINGERS = { E: ['023000', '134111'], A: ['x02310', 'x13421'], D: ['xx0231', 'xx1342'] };
const mod12 = (n) => ((n % 12) + 12) % 12;

export function openChord(name) {
  return OPEN_CHORDS[name]?.slice() ?? null;
}

/** A chord played with a CAGED shape, as low on the neck as it goes. Null if the shape has no minor form. */
export function chordShape(shape, name) {
  const { root, minor } = parseChord(name);
  const open = OPEN_CHORDS[shape + (minor ? 'm' : '')];
  if (!open) return null;
  const up = mod12(pitchClass(root) - pitchClass(shape));
  return open.map((fret) => (fret === x ? x : fret + up));
}

/** The ways to play a minor chord with a shape, fullest first: [{ name, frets, fingers }], written as in lesson files. */
export function minorVoicings(name) {
  return Object.entries(MINOR_FINGERS).map(([shape, [open, moved]]) => {
    const frets = chordShape(shape, name);
    const isOpen = frets.includes(0);
    return { name, frets: frets.join(frets.some((fret) => fret > 9) ? ' ' : ''), fingers: isOpen ? open : moved };
  });
}

/** The [first, last] fret a set of frets covers. */
export function fretRange(frets) {
  const played = frets.filter((fret) => fret !== x);
  return [Math.min(...played), Math.max(...played)];
}

/** Every [first, last] fret range where a major CAGED shape fits on the neck. */
export function shapeWindows(shape, root) {
  return repeatUpNeck(...fretRange(chordShape(shape, root)));
}

/** The same range again every 12 frets, for as long as it fits. */
export function repeatUpNeck(first, last) {
  const windows = [];
  for (; last <= LAST_FRET; first += 12, last += 12) windows.push([first, last]);
  return windows;
}

/** True if the frets play exactly the notes of the chord, with the root lowest. */
export function isVoicing(frets, name) {
  const played = frets.flatMap((fret, string) => (fret === x ? [] : [pitchAt(string, fret)]));
  const wanted = chordNotes(name).map(pitchClass);
  return played[0] === wanted[0]
    && played.every((pc) => wanted.includes(pc))
    && wanted.every((pc) => played.includes(pc));
}

/** Reads frets as people write them: 'x02220', or with spaces once any fret has two digits. */
export function parseFrets(text) {
  return (text.includes(' ') ? text.split(' ') : [...text]).map((fret) => (fret === x ? x : Number(fret)));
}
