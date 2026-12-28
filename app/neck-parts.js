// The fretboard, its controls and its tab, as separate parts for a view to lay out.

import { choices } from './choices.js';
import { el } from './dom.js';
import { changePractice, practice } from './practice.js';
import { keyName } from '../theory/keys.js';
import { MODES, centreOn, focusMark, fretboard, neckModel, pickLabel, picksFor } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

/** `id` keeps the buttons of two views apart. `onChange` runs after the key, shape or labels change.
    `aside` goes beside the title. */
export function neckParts(id, { onChange = () => {}, aside = '' } = {}) {
  const neck = el('div', { className: 'neck-area' });
  const controls = el('div', { className: 'panel controls' });
  const tab = el('div', { className: 'panel tab-area' });

  function change(changes, name, fret) {
    changePractice(changes);
    draw();
    if (name === 'mark') focusMark(neck, fret);
    else document.querySelector(`input[name="${id}-${name}"]:checked`).focus({ preventScroll: true });
    onChange();
  }

  /** Call once the parts are on the page. */
  function draw() {
    const { pc, mode, pick, intervals } = practice;
    const model = neckModel(practice);
    const board = fretboard(model, {
      label: intervals ? 'interval' : 'note',
      pick,
      onMark: (name, fret) => change({ pick: name === pick ? 'all' : name }, 'mark', fret),
    });
    neck.replaceChildren(
      el('div', { className: 'neck-head' },
        el('h3', {}, model.caption),
        aside,
        choices({
          legend: 'Label dots with', name: `${id}-labels`, value: intervals,
          options: [[false, 'Notes'], [true, 'Intervals']],
          onPick: (value) => change({ intervals: value }, 'labels'),
        })),
      board);
    centreOn(board, model.windows);

    controls.replaceChildren(
      choices({
        legend: 'Show', name: `${id}-mode`, value: mode,
        options: Object.entries(MODES).map(([value, { label }]) => [value, label]),
        // Shapes and boxes are different lists, so a pick only carries over within one.
        onPick: (value) => change({ mode: value, pick: picksFor(value).includes(pick) ? pick : 'all' }, 'mode'),
      }),
      choices({
        legend: 'Key', name: `${id}-key`, value: pc,
        options: Array.from({ length: 12 }, (_, value) => [value, keyName(value, MODES[mode].scale)]),
        onPick: (value) => change({ pc: value }, 'key'),
      }),
      choices({
        legend: mode === 'chord' ? 'CAGED shape' : 'Box', name: `${id}-pick`, value: pick,
        options: [['all', 'All'], ...picksFor(mode).map((value) => [value, pickLabel(value)])],
        onPick: (value) => change({ pick: value }, 'pick'),
      }));

    tab.replaceChildren(
      el('h3', {}, pick === 'all' ? 'Tab' : pickLabel(pick)),
      model.tab ? tabBlock(model.tab) : el('p', { className: 'muted' }, `Pick a ${mode === 'chord' ? 'shape' : 'box'} to see its tab.`),
      dotKey(mode));
  }

  return { neck, controls, tab, draw };
}

function dotKey(mode) {
  const entry = (kind, text) => el('span', { className: 'key-entry' }, el('span', { className: `dot ${kind}` }), text);
  return el('div', { className: 'row muted key' },
    entry('root', 'Root'),
    entry('chord', 'Chord note'),
    ...(MODES[mode].extra.length ? [entry('extra', 'Extra note')] : []));
}
