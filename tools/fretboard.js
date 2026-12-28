// The neck: which notes to show, and drawing them.

import { el } from '../app/dom.js';
import { BOXES, boxNotes, boxShape, boxWindows } from '../theory/boxes.js';
import { SHAPES, chordShape, shapeWindows } from '../theory/caged.js';
import { keyName } from '../theory/keys.js';
import { INTERVALS, LAST_FRET, STRINGS, noteAbove, pitchAt } from '../theory/notes.js';
import { chordTab, scaleTab } from './tab.js';

export const MODES = {
  chord: { label: 'Chord notes', scale: 'major', chord: [0, 4, 7], extra: [] },
  major: { label: 'Major pentatonic', scale: 'major', chord: [0, 4, 7], extra: [2, 9] },
  minor: { label: 'Minor pentatonic', scale: 'minor', chord: [0, 3, 7], extra: [5, 10] },
};
const INLAYS = [3, 5, 7, 9, 12, 15];
const FRETS = Array.from({ length: LAST_FRET + 1 }, (_, fret) => fret);

/** What can be picked in a mode: CAGED shapes for chords, box numbers for pentatonics. */
export const picksFor = (mode) => (mode === 'chord' ? SHAPES : BOXES);
export const pickLabel = (pick) => (typeof pick === 'number' ? `Box ${pick}` : `${pick} shape`);

/** Everything needed to draw the neck. `pick` is a shape, a box number or 'all'. */
export function neckModel({ pc, mode, pick }) {
  const { scale, chord, extra } = MODES[mode];
  const root = keyName(pc, scale);
  const windowsOf = (p) => (mode === 'chord' ? shapeWindows(p, root) : boxWindows(p, root, scale));

  const marks = {};
  for (const p of picksFor(mode)) {
    for (const [first] of windowsOf(p)) marks[first] = mode === 'chord' ? p : pickLabel(p);
  }

  const windows = pick === 'all' ? [] : windowsOf(pick);
  const inside = (fret) => windows.some(([first, last]) => fret >= first && fret <= last);
  const cells = STRINGS.map((_, string) => FRETS.map((fret) => {
    const step = (pitchAt(string, fret) - pc + 12) % 12;
    if (![...chord, ...extra].includes(step)) return null;
    return {
      note: noteAbove(root, step),
      interval: INTERVALS[step].label,
      kind: step === 0 ? 'root' : chord.includes(step) ? 'chord' : 'extra',
      faded: pick !== 'all' && !inside(fret),
    };
  }));

  let caption = `${root} ${scale} ${mode === 'chord' ? 'chord' : 'pentatonic'}`;
  let tab = null;
  if (pick !== 'all') {
    caption += ` · ${pickLabel(pick)}, frets ${windows.map(([first, last]) => `${first} to ${last}`).join(' and ')}`;
    if (mode === 'chord') {
      tab = chordTab([[root, chordShape(pick, root)]]);
    } else {
      caption += `, over the ${boxShape(pick, scale)}${scale === 'minor' ? 'm' : ''}-shape chord`;
      tab = scaleTab(boxNotes(pick, root, scale));
    }
  }
  return { cells, marks, windows, caption, tab };
}

/** Draws a model from neckModel. Low E is at the bottom, as in tab. */
export function fretboard({ cells, marks, windows, caption }, { intervals = false } = {}) {
  const inside = (fret) => windows.some(([first, last]) => fret >= first && fret <= last);
  const board = el('div', { className: 'board', role: 'img', ariaLabel: caption });
  for (let string = STRINGS.length - 1; string >= 0; string--) {
    board.append(el('div', { className: 'string-name' }, STRINGS[string]));
    cells[string].forEach((cell, fret) => {
      const square = el('div', { className: `fret${fret === 0 ? ' nut' : ''}${inside(fret) ? ' inside' : ''}` });
      if (cell) {
        square.append(el('span', { className: `dot ${cell.kind}${cell.faded ? ' faded' : ''}` }, intervals ? cell.interval : cell.note));
      }
      board.append(square);
    });
  }
  board.append(el('div'), ...FRETS.map((fret) => el('div', { className: `fret-number${INLAYS.includes(fret) ? ' inlay' : ''}` }, String(fret))));
  board.append(el('div'), ...FRETS.map((fret) => el('div', { className: 'mark' }, marks[fret] ?? '')));
  return el('div', { className: 'neck' }, board);
}

/** On a narrow screen, scrolls sideways so the picked shape is in the middle. */
export function centreOn(neck, windows) {
  if (!windows.length) return;
  const [first, last] = windows[0];
  const squares = neck.querySelectorAll('.fret-number');
  const left = squares[first].offsetLeft;
  const right = squares[last].offsetLeft + squares[last].offsetWidth;
  neck.scrollLeft = (left + right - neck.clientWidth) / 2;
}
