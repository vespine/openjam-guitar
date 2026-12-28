import { el } from '../dom.js';

export function render(section) {
  section.replaceChildren(
    el('h2', {}, 'Library'),
    el('div', { className: 'panel' },
      el('h3', {}, 'No modules yet'),
      el('p', { className: 'muted' }, 'Every module and its lessons will be listed here.')),
  );
}
