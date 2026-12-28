import { el } from '../dom.js';

export function render(section) {
  section.replaceChildren(
    el('h2', {}, 'Neck'),
    el('div', { className: 'panel' },
      el('h3', {}, 'The fretboard is on its way'),
      el('p', { className: 'muted' }, 'Chords, CAGED shapes and pentatonic boxes will show up here.')),
  );
}
