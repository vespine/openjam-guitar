// Notes, intervals and where they are on the neck, in standard tuning.
// A pitch class is a number from 0 (C) to 11 (B). Strings count from 0 (low E) to 5 (high e).

export const STRINGS = ['E', 'A', 'D', 'G', 'B', 'e'];
export const LAST_FRET = 15;

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PITCH = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTALS = { '-2': '♭♭', '-1': '♭', 0: '', 1: '♯', 2: '♯♯' };
const OPEN = [4, 9, 2, 7, 11, 4];

// Indexed by semitones above the root. `letters` is how many letter names up the note is.
export const INTERVALS = [
  { label: 'R', letters: 0 }, { label: '♭2', letters: 1 }, { label: '2', letters: 1 },
  { label: '♭3', letters: 2 }, { label: '3', letters: 2 }, { label: '4', letters: 3 },
  { label: '♭5', letters: 4 }, { label: '5', letters: 4 }, { label: '♭6', letters: 5 },
  { label: '6', letters: 5 }, { label: '♭7', letters: 6 }, { label: '7', letters: 6 },
];

const wrap = (n) => ((n % 12) + 12) % 12;

export function pitchClass(name) {
  const match = /^([A-G])(♯♯?|♭♭?)?$/.exec(name);
  if (!match) throw new RangeError(`Not a note name: ${name}`);
  const shift = { '♯': 1, '♯♯': 2, '♭': -1, '♭♭': -2 }[match[2]] ?? 0;
  return wrap(LETTER_PITCH[LETTERS.indexOf(match[1])] + shift);
}

/** A note's name without a key: a plain letter, or a sharp. */
export function noteOf(pc) {
  const letter = LETTER_PITCH.indexOf(pc);
  return letter < 0 ? `${LETTERS[LETTER_PITCH.indexOf(pc - 1)]}♯` : LETTERS[letter];
}

export function pitchAt(string, fret) {
  return wrap(OPEN[string] + fret);
}

/** Names the note some semitones above a root, so E up a major third is G♯, never A♭. */
export function noteAbove(root, semitones) {
  const letter = (LETTERS.indexOf(root[0]) + INTERVALS[semitones].letters) % 7;
  const shift = wrap(pitchClass(root) + semitones - LETTER_PITCH[letter] + 6) - 6;
  return LETTERS[letter] + ACCIDENTALS[shift];
}

/** MIDI note number to hertz (69 is A at 440 Hz). */
export function frequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}
