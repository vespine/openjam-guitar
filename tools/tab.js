// Plain-text guitar tab.

import { el } from '../app/dom.js';
import { STRINGS } from '../theory/notes.js';

const TOP_TO_BOTTOM = [5, 4, 3, 2, 1, 0];

/** Notes played one at a time. Each is [string, fret], where fret can also be text such as '7b9'. `gap` is the dashes between them. */
export function scaleTab(notes, gap = 2) {
  return TOP_TO_BOTTOM.map((row) => {
    const cells = notes.map(([string, fret]) => {
      const text = String(fret);
      return (string === row ? text : '').padEnd(text.length + gap, '-');
    });
    return `${STRINGS[row]}|-${cells.join('')}|`;
  }).join('\n');
}

/** Chords side by side with their names above. Each is [name, frets], frets from low E to high e. */
export function chordTab(chords) {
  const widths = chords.map(([name, frets]) => Math.max(name.length, ...frets.map((fret) => String(fret).length)) + 2);
  const names = `   ${chords.map(([name], i) => name.padEnd(widths[i])).join('')}`.trimEnd();
  const lines = TOP_TO_BOTTOM.map((row) => {
    const cells = chords.map(([, frets], i) => String(frets[row]).padEnd(widths[i], '-'));
    return `${STRINGS[row]}|-${cells.join('')}|`;
  });
  return [names, ...lines].join('\n');
}

export function tabBlock(text) {
  // Focusable, so a wide tab can be scrolled with the keyboard.
  const block = el('pre', { className: 'tab', tabIndex: 0 }, text);
  // Lets the stylesheet pick the largest text that fits.
  block.style.setProperty('--characters', Math.max(...text.split('\n').map((line) => line.length)));
  return block;
}
