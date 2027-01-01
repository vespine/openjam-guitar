// Open chords, and the same five shapes (C A G E D) moved up the neck.
// Chord frets are listed from low E to high e; 'x' is a string you don't play.

import { chordNotes, parseChord } from './keys.js';
import { LAST_FRET, pitchAt, pitchClass } from './notes.js';

export const SHAPES = ['C', 'A', 'G', 'E', 'D'];

const x = 'x';
const OPEN_CHORDS = {
  C: [x, 3, 2, 0, 1, 0], A: [x, 0, 2, 2, 2, 0], G: [3, 2, 0, 0, 0, 3], E: [0, 2, 2, 1, 0, 0], D: [x, x, 0, 2, 3, 2],
  Am: [x, 0, 2, 2, 1, 0], Em: [0, 2, 2, 0, 0, 0], Dm: [x, x, 0, 2, 3, 1],
  C7: [x, 3, 2, 3, 1, 0], A7: [x, 0, 2, 0, 2, 0], G7: [3, 2, 0, 0, 0, 1], E7: [0, 2, 0, 1, 0, 0], D7: [x, x, 0, 2, 1, 2],
  Am7: [x, 0, 2, 0, 1, 0], Em7: [0, 2, 0, 0, 0, 0], Dm7: [x, x, 0, 2, 1, 1],
};
// Shapes that lose a string when they move up, because there's no finger left for it.
const MOVED = { C7: [x, 3, 2, 3, 1, x] };
// Which finger goes where, as in lesson files. An open shape needs no barre, so it's fingered differently.
const FINGERS = {
  C: ['x32010', 'x43121'], A: ['x01230', 'x12341'], G: ['210003', '321114'], E: ['023100', '134211'], D: ['xx0132', 'xx1243'],
  Em: ['023000', '134111'], Am: ['x02310', 'x13421'], Dm: ['xx0231', 'xx1342'],
  C7: ['x32410', 'x3241x'], A7: ['x01020', 'x13141'], G7: ['320001', '431112'], E7: ['020100', '131211'], D7: ['xx0213', 'xx1324'],
  Am7: ['x02010', 'x13121'], Em7: ['020000', '131111'], Dm7: ['xx0211', 'xx1322'],
};
const mod12 = (n) => ((n % 12) + 12) % 12;

export function openChord(name) {
  return OPEN_CHORDS[name]?.slice() ?? null;
}

/** A chord played with a CAGED shape, as low on the neck as it goes. Null if the shape has no minor form. */
export function chordShape(shape, name) {
  const { root } = parseChord(name);
  return shapeAt(shape + kindOf(name), mod12(pitchClass(root) - pitchClass(shape)));
}

/** What comes after the root of a chord's name, which its shapes share: 'm', '7', 'm7' or nothing. */
const kindOf = (name) => name.slice(parseChord(name).root.length);

function shapeAt(shape, up) {
  const frets = (up > 0 && MOVED[shape]) || OPEN_CHORDS[shape];
  return frets?.map((fret) => (fret === x ? x : fret + up)) ?? null;
}

/** The shapes a chord can be played with: C A G E D, or Am Em Dm for a minor chord. Those of a seventh are C7, Am7 and so on. */
export function shapesOf(name) {
  return (parseChord(name).minor ? ['A', 'E', 'D'] : SHAPES).map((letter) => letter + kindOf(name));
}

/** How to play a chord with one of its shapes, `up` frets above its lowest place: { frets, fingers }. */
export function shapeVoicing(shape, name, up = 0) {
  const lowest = mod12(pitchClass(parseChord(name).root) - pitchClass(shape[0]));
  const frets = shapeAt(shape, lowest + up);
  const [open, moved] = FINGERS[shape];
  return { frets, fingers: frets.includes(0) ? open : moved };
}

/** Which of a chord's shapes these frets are, wherever they are on the neck. Some of its strings can be left out. */
export function shapeOf(frets, name) {
  const played = parseFrets(frets);
  const isPart = (whole) => played.every((fret, string) => fret === x || fret === whole[string]);
  return shapesOf(name).find((shape) => [0, 12].some((up) => isPart(shapeVoicing(shape, name, up).frets)));
}

/** The ways to play a chord, fullest first: [{ name, frets, fingers }], written as in lesson files. Leaves out the G shape, a hard stretch. */
export function voicingsOf(name) {
  const shapes = parseChord(name).minor ? ['Em', 'Am', 'Dm'] : ['E', 'A', 'C', 'D'];
  return shapes.map((shape) => {
    const { frets, fingers } = shapeVoicing(shape, name);
    return { name, frets: frets.join(frets.some((fret) => fret > 9) ? ' ' : ''), fingers };
  });
}

/** The [first, last] fret a set of frets covers. */
export function fretRange(frets) {
  const played = frets.filter((fret) => fret !== x);
  return [Math.min(...played), Math.max(...played)];
}

/** Every [first, last] fret range where a CAGED shape of a chord fits on the neck. */
export function shapeWindows(shape, name) {
  const windows = [];
  for (let up = 0; ; up += 12) {
    const window = fretRange(shapeVoicing(shape[0] + kindOf(name), name, up).frets);
    if (window[1] > LAST_FRET) return windows;
    windows.push(window);
  }
}

/** The same range again every 12 frets, for as long as it fits. */
export function repeatUpNeck(first, last) {
  const windows = [];
  for (; last <= LAST_FRET; first += 12, last += 12) windows.push([first, last]);
  return windows;
}

/** The shape of a chord that sits closest to a [first, last] fret range. */
export function nearestShape(name, [first, last]) {
  const distance = (shape) => Math.min(...shapeWindows(shape, name).map(([from, to]) => Math.abs(from - first) + Math.abs(to - last)));
  return shapesOf(name).reduce((nearest, shape) => (distance(shape) < distance(nearest) ? shape : nearest));
}

/** True if the frets play exactly the notes of the chord, with the root lowest. A seventh may leave out its fifth, as many shapes do. */
export function isVoicing(frets, name) {
  const played = frets.flatMap((fret, string) => (fret === x ? [] : [pitchAt(string, fret)]));
  const wanted = chordNotes(name).map(pitchClass);
  return played[0] === wanted[0]
    && played.every((pc) => wanted.includes(pc))
    && wanted.every((pc, i) => played.includes(pc) || (i === 2 && wanted.length > 3));
}

/** Reads frets as people write them: 'x02220', or with spaces once any fret has two digits. */
export function parseFrets(text) {
  return (text.includes(' ') ? text.split(' ') : [...text]).map((fret) => (fret === x ? x : Number(fret)));
}
