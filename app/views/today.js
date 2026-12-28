import { el } from '../dom.js';

export function render(section) {
  section.replaceChildren(
    el('h2', {}, 'Today'),
    el('div', { className: 'panel' },
      el('h3', {}, 'No lessons yet'),
      el('p', { className: 'muted' }, 'Your next 10-minute session will show up here once the first module is added.')),
  );
}
