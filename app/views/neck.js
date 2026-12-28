import { el } from '../dom.js';
import { neckParts } from '../neck-parts.js';
import { loadPractice } from '../practice.js';

export async function render(section) {
  await loadPractice();
  const { neck, controls, tab, draw } = neckParts('neck');
  section.replaceChildren(el('h2', { className: 'sr-only' }, 'Neck'), el('div', { className: 'neck-view' }, neck, controls, tab));
  draw();
}
