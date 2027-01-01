// The neck: which notes to show, and drawing them.

import { el } from '../app/dom.js';
import { BOXES, boxNotes, boxShape, boxWindows } from '../theory/boxes.js';
import { SHAPES, chordShape, fretRange, parseFrets, shapeOf, shapeVoicing, shapeWindows, shapesOf } from '../theory/caged.js';
import { chordNotes, keyName, parseChord, scale } from '../theory/keys.js';
import { INTERVALS, LAST_FRET, STRINGS, noteAbove, noteOf, pitchAt, pitchClass } from '../theory/notes.js';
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
/** One shape or box in words, or a list of them. */
export function pickLabel(pick) {
  const picks = [pick].flat();
  const names = picks.join(', ').replace(/, (?=[^,]*$)/, ' and ');
  const more = picks.length > 1;
  return typeof picks[0] === 'number' ? `Box${more ? 'es' : ''} ${names}` : `${names} shape${more ? 's' : ''}`;
}

/**
 * Everything needed to draw the neck. `pick` is a shape, a box number or 'all'. It can also be a list of boxes, each then at its lowest place.
 * `title` is the caption without its frets.
 * `over` is a chord to play a pentatonic over: its notes then stand out instead of the key's own chord.
 */
export function neckModel({ pc, mode, pick, over = null }) {
  const { scale, chord, extra } = MODES[mode];
  const root = keyName(pc, scale);
  const windowsOf = (p) => (mode === 'chord' ? shapeWindows(p, root) : boxWindows(p, root, scale));

  const marks = {};
  for (const p of picksFor(mode)) {
    for (const [first] of windowsOf(p)) marks[first] = p;
  }

  const landing = over ? chordNotes(over) : [];
  const windows = pick === 'all' ? [] : Array.isArray(pick) ? pick.map((box) => windowsOf(box)[0]) : windowsOf(pick);
  const shape = mode === 'chord' && pick !== 'all' ? chordShape(pick, root) : null;
  // A shape lights only the notes it plays; a box lights every note between its frets.
  const isLit = (string, fret) => windows.some(([first, last]) => (
    shape ? shape[string] + first - windows[0][0] === fret : fret >= first && fret <= last));
  const cells = STRINGS.map((_, string) => FRETS.map((fret) => {
    const step = (pitchAt(string, fret) - pc + 12) % 12;
    if (![...chord, ...extra].includes(step)) return null;
    const fromRoot = over ? (pitchAt(string, fret) - pitchClass(landing[0]) + 12) % 12 : step;
    const isChordNote = over ? landing.map(pitchClass).includes(pitchAt(string, fret)) : chord.includes(step);
    return {
      note: noteAbove(root, step),
      interval: INTERVALS[fromRoot].label,
      kind: fromRoot === 0 ? 'root' : isChordNote ? 'chord' : 'extra',
      faded: pick !== 'all' && !isLit(string, fret),
    };
  }));

  let caption = `${root} ${scale} ${mode === 'chord' ? 'chord' : 'pentatonic'}`;
  let title = caption;
  let tab = null;
  if (pick !== 'all') {
    title += ` · ${pickLabel(pick)}`;
    caption = `${title}, ${fretsText(windows)}`;
    if (mode === 'chord') {
      tab = chordTab([[root, chordShape(pick, root)]]);
    } else if (Array.isArray(pick)) {
      const notes = pick.flatMap((box) => boxNotes(box, root, scale));
      // Boxes side by side share notes. Close together, all of them fit on one line.
      tab = scaleTab(notes.filter(([string, fret], i) => i === notes.findIndex((each) => each[0] === string && each[1] === fret))
        .sort((a, b) => a[0] - b[0] || a[1] - b[1]), 1);
    } else {
      caption += `, over the ${boxShape(pick, scale)}${scale === 'minor' ? 'm' : ''}-shape chord`;
      tab = scaleTab(boxNotes(pick, root, scale));
    }
  }
  if (over) {
    const inScale = [...chord, ...extra].map((step) => (pc + step) % 12);
    const notes = landing.filter((note) => inScale.includes(pitchClass(note)));
    const landOn = ` · land on ${notes.join(', ').replace(/, (?=[^,]*$)/, ' or ')}`;
    title = over + (pick === 'all' ? '' : ` over ${pickLabel(pick)}`) + landOn;
    caption = `${over} over ${pick === 'all' ? caption : pickLabel(pick)}${landOn}`;
  }
  return { cells, marks, windows, title, caption, tab };
}

/**
 * The neck for a chord, given with a lesson's way of playing it, if there is one: { name, frets, fingers }.
 * `pick` is one of its shapes, or 'all'. It starts as the lesson's. The model says which is picked, and lit dots say their finger.
 */
export function voicingModel({ name, frets, fingers }, pick = frets ? shapeOf(frets, name) : 'all') {
  const { root, minor, seventh } = parseChord(name);
  const chord = [...MODES[minor ? 'minor' : 'chord'].chord, ...(seventh ? [10] : [])];
  const marks = {};
  for (const shape of shapesOf(name)) {
    for (const [first] of shapeWindows(shape, name)) marks[first] = shape;
  }

  // The lesson's own shape is only shown where the lesson plays it. The others show everywhere they fit.
  let places = [];
  if (frets && pick === shapeOf(frets, name)) places = [{ frets: parseFrets(frets), fingers }];
  else if (pick !== 'all') places = shapeWindows(pick, name).map((_, octave) => shapeVoicing(pick, name, 12 * octave));

  const cells = STRINGS.map((_, string) => FRETS.map((fret) => {
    const step = (pitchAt(string, fret) - pitchClass(root) + 12) % 12;
    if (!chord.includes(step)) return null;
    const played = places.find((place) => place.frets[string] === fret);
    return {
      note: noteAbove(root, step),
      interval: INTERVALS[step].label,
      kind: step === 0 ? 'root' : 'chord',
      faded: pick !== 'all' && !played,
      ...(played && { finger: played.fingers[string] }),
    };
  }));
  const windows = places.map((place) => fretRange(place.frets));
  const title = `${name} chord${pick === 'all' ? '' : ` · ${pickLabel(pick)}`}`;
  return { cells, marks, windows, pick, title, caption: title + (windows.length ? `, ${fretsText(windows)}` : ''), tab: places.length ? chordTab([[name, places[0].frets]]) : null };
}

/** The neck with several shapes of a chord on it, each at its lowest place. The tab has them side by side. */
export function shapesModel({ name, shapes }) {
  const places = shapes.map((shape) => shapeVoicing(shape, name));
  const { cells, marks } = voicingModel({ name });
  const playing = (string, fret) => places.filter((place) => place.frets[string] === fret);
  const windows = places.map(({ frets }) => fretRange(frets));
  const title = `${name} chord · ${pickLabel(shapes)}`;
  return {
    cells: cells.map((row, string) => row.map((cell, fret) => {
      const [place] = playing(string, fret);
      // Shapes can need different fingers for the same note, so only one on its own says which.
      return cell && { ...cell, faded: !place, ...(place && shapes.length === 1 && { finger: place.fingers[string] }) };
    })),
    marks,
    windows,
    title,
    caption: `${title}, ${fretsText(windows)}`,
    tab: chordTab(places.map(({ frets }, i) => [pickLabel(shapes[i]), frets])),
  };
}

/** What the strings can show. */
export const NOTES_SHOWN = { plain: 'Plain notes', all: 'All notes', key: 'In key' };
const OCTAVE = 12;

/** The neck with the notes of some strings on it, and nothing on the others. One string on its own has a tab, up to fret 12.
 * With `show: 'key'` it's the scale of the key on a pitch class, with `pc` and `minor`. */
export function stringsModel({ strings, show, pc, minor }) {
  const mode = minor ? 'minor' : 'major';
  const inKey = show === 'key' ? scale(keyName(pc, mode), mode) : null;
  function cellFor(pitch) {
    if (inKey) {
      const note = inKey.find((each) => pitchClass(each) === pitch);
      return note ? { note, kind: pitch === pc ? 'root' : 'chord' } : null;
    }
    const note = noteOf(pitch);
    const plain = note.length === 1;
    return plain || show === 'all' ? { note, kind: plain ? 'chord' : 'extra' } : null;
  }
  const cells = STRINGS.map((_, string) => FRETS.map((fret) => (strings.includes(string) ? cellFor(pitchAt(string, fret)) : null)));
  const title = `${stringsText(strings)} · ${inKey ? `${inKey[0]} ${mode}` : NOTES_SHOWN[show].toLowerCase()}`;
  const frets = cells[strings[0]].flatMap((cell, fret) => (cell && fret <= OCTAVE ? [fret] : []));
  const tab = strings.length === 1 ? scaleTab(frets.map((fret) => [strings[0], fret])) : null;
  return { cells, marks: {}, windows: [], title, caption: title, tab };
}

function stringsText(strings) {
  if (strings.length === STRINGS.length) return 'All strings';
  const names = strings.map((string) => ({ 0: 'Low E', 5: 'High e' }[string] ?? STRINGS[string]));
  return `${names.join(', ').replace(/, (?=[^,]*$)/, ' and ')} string${names.length > 1 ? 's' : ''}`;
}

/** The strings on show after tapping one, or 'all'. From all of them, a tap picks just that one. There's always at least one. */
export function pickString(strings, tapped) {
  const isAll = strings.length === STRINGS.length;
  if (tapped === 'all') return isAll ? [0] : STRINGS.map((_, string) => string);
  if (isAll) return [tapped];
  if (!strings.includes(tapped)) return [...strings, tapped].sort((a, b) => a - b);
  return strings.length > 1 ? strings.filter((string) => string !== tapped) : strings;
}

const fretsText = (windows) => `frets ${windows.map(([first, last]) => `${first} to ${last}`).join(' and ')}`;

/** Draws a model. `label` is what the dots say: 'note', 'interval' or 'finger'.
    With `onMark`, the frets where a shape or box starts are buttons, and `pick` is the one that's on, or a list. Low E is at the bottom, as in tab. */
export function fretboard({ cells, marks, windows, caption }, { label = 'note', pick, onMark } = {}) {
  const inside = (fret) => windows.some(([first, last]) => fret >= first && fret <= last);
  // Of several, only the ones on show are on, not the same shape again 12 frets up.
  const isOn = (fret) => (Array.isArray(pick) ? windows.some(([first]) => first === fret) : marks[fret] === pick);
  const board = el('div', { className: 'board', role: onMark ? 'group' : 'img', ariaLabel: caption });
  for (let string = STRINGS.length - 1; string >= 0; string--) {
    board.append(el('div', { className: 'string-name' }, STRINGS[string]));
    cells[string].forEach((cell, fret) => {
      const square = el('div', { className: `fret${fret === 0 ? ' nut' : ''}${inside(fret) ? ' inside' : ''}` });
      if (cell) {
        square.append(el('span', { className: `dot ${cell.kind}${cell.faded ? ' faded' : ''}` }, cell[label] ?? cell.note));
      }
      board.append(square);
    });
  }
  board.append(el('div'), ...FRETS.map((fret) => fretNumber(fret, marks[fret], isOn(fret), onMark)));
  return el('div', { className: 'neck' }, board);
}

/** The number under a fret. Where a shape or box starts it also says which, as a button if there's an `onMark`. */
function fretNumber(fret, mark, isOn, onMark) {
  const className = `fret-number${INLAYS.includes(fret) ? ' inlay' : ''}`;
  if (mark === undefined) return el('div', { className }, String(fret));
  const text = [el('span', { className: 'number' }, String(fret)), typeof mark === 'number' ? pickLabel(mark) : mark];
  if (!onMark) return el('div', { className: `${className} mark` }, ...text);
  return el('button', {
    type: 'button',
    className: `${className} mark`,
    ariaLabel: `${pickLabel(mark)}, fret ${fret}`,
    ariaPressed: String(isOn),
    onclick: () => onMark(mark, fret),
  }, ...text);
}

/** Puts the keyboard focus back on a shape or box name after a redraw. */
export function focusMark(neck, fret) {
  neck.querySelectorAll('.fret-number')[fret].focus({ preventScroll: true });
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
