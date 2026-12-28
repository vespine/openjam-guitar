import { el } from './dom.js';

/** A row of buttons where one is always picked. `options` is a list of [value, label]. */
export function choices({ legend, name, options, value, onPick }) {
  const row = el('div', { className: 'row' });
  for (const [option, label] of options) {
    const input = el('input', { type: 'radio', name, value: option, checked: option === value });
    input.addEventListener('change', () => onPick(option));
    row.append(el('label', { className: 'choice' }, input, el('span', {}, label)));
  }
  return el('fieldset', {}, el('legend', { className: 'muted' }, legend), row);
}
