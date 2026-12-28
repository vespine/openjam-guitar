import { choices } from '../choices.js';
import { el } from '../dom.js';
import { keyName } from '../../theory/keys.js';
import { MODES, centreOn, fretboard, neckModel, pickLabel, picksFor } from '../../tools/fretboard.js';
import { tabBlock } from '../../tools/tab.js';

// Kept while the app is open, so coming back to the Neck shows the same thing.
const state = { pc: 4, mode: 'chord', pick: 'all', intervals: false };

export function render(section) {
  const controls = el('div', { className: 'controls' });
  const picture = el('div');
  const tab = el('div');
  // The neck comes first, so it stays in view on a phone while you change the settings.
  section.replaceChildren(el('h2', {}, 'Neck'), picture, controls, tab);

  const drawControls = () => controls.replaceChildren(
    choices({
      legend: 'Show', name: 'neck-mode', value: state.mode,
      options: Object.entries(MODES).map(([mode, { label }]) => [mode, label]),
      onPick: (mode) => {
        // Shapes and boxes are different lists, so a pick only carries over within one.
        if (!picksFor(mode).includes(state.pick)) state.pick = 'all';
        change({ mode }, 'neck-mode');
      },
    }),
    choices({
      legend: 'Key', name: 'neck-key', value: state.pc,
      options: Array.from({ length: 12 }, (_, pc) => [pc, keyName(pc, MODES[state.mode].scale)]),
      onPick: (pc) => change({ pc }),
    }),
    choices({
      legend: state.mode === 'chord' ? 'CAGED shape' : 'Box', name: 'neck-pick', value: state.pick,
      options: [['all', 'All'], ...picksFor(state.mode).map((pick) => [pick, pickLabel(pick)])],
      onPick: (pick) => change({ pick }),
    }),
    choices({
      legend: 'Label dots with', name: 'neck-labels', value: state.intervals,
      options: [[false, 'Note names'], [true, 'Intervals']],
      onPick: (intervals) => change({ intervals }),
    }),
  );

  const drawPicture = () => {
    const model = neckModel(state);
    const neck = fretboard(model, state);
    picture.replaceChildren(el('h3', { className: 'caption' }, model.caption), neck, key());
    tab.replaceChildren(...(model.tab ? [el('h3', { className: 'caption' }, 'Tab'), tabBlock(model.tab)] : []));
    centreOn(neck, model.windows);
  };

  function change(changes, redrawControlsFor) {
    Object.assign(state, changes);
    if (redrawControlsFor) {
      drawControls();
      controls.querySelector(`input[name="${redrawControlsFor}"]:checked`).focus({ preventScroll: true });
    }
    drawPicture();
  }

  drawControls();
  drawPicture();
}

function key() {
  const entry = (kind, text) => el('span', { className: 'key-entry' }, el('span', { className: `dot ${kind}` }), text);
  return el('div', { className: 'row muted key' },
    entry('root', 'Root'),
    entry('chord', 'Other chord notes'),
    ...(MODES[state.mode].extra.length ? [entry('extra', 'Extra scale notes')] : []));
}
