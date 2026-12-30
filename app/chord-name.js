// A chord's name for a button, with the 7 of a seventh small and raised, so long names fit.

import { el } from './dom.js';

export function chordName(name) {
  return name.endsWith('7') ? el('span', {}, name.slice(0, -1), el('sup', {}, '7')) : el('span', {}, name);
}
