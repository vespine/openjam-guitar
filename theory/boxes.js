// The five pentatonic boxes. A major key shares its boxes with its relative minor
// (C major and A minor), so both are worked out from the minor root.

import { repeatUpNeck } from './caged.js';
import { pitchAt, pitchClass } from './notes.js';

export const BOXES = [1, 2, 3, 4, 5];

// First and last fret of each box in A minor.
const A_MINOR = { 1: [5, 8], 2: [7, 10], 3: [9, 13], 4: [12, 15], 5: [2, 5] };
const MINOR_STEPS = [0, 3, 5, 7, 10];
const CHORD_SHAPE = {
  minor: { 1: 'E', 2: 'D', 3: 'C', 4: 'A', 5: 'G' },
  major: { 1: 'G', 2: 'E', 3: 'D', 4: 'C', 5: 'A' },
};
const mod12 = (n) => ((n % 12) + 12) % 12;
const minorRoot = (root, mode) => mod12(pitchClass(root) - (mode === 'major' ? 3 : 0));

/** Every [first, last] fret range where the box fits on the neck, lowest first. */
export function boxWindows(box, root, mode) {
  const [first, last] = A_MINOR[box];
  const lowest = mod12(first + minorRoot(root, mode) - pitchClass('A'));
  return repeatUpNeck(lowest, lowest + last - first);
}

/** The notes of the box as [string, fret], low E string first. Uses its lowest position unless given another window. */
export function boxNotes(box, root, mode, [first, last] = boxWindows(box, root, mode)[0]) {
  const notes = [];
  for (let string = 0; string < 6; string++) {
    for (let fret = first; fret <= last; fret++) {
      if (MINOR_STEPS.includes(mod12(pitchAt(string, fret) - minorRoot(root, mode)))) notes.push([string, fret]);
    }
  }
  return notes;
}

/** The CAGED chord shape the box is built around. */
export function boxShape(box, mode) {
  return CHORD_SHAPE[mode][box];
}
