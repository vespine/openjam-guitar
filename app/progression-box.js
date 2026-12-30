// The box for making your own progression.

import { choices } from './choices.js';
import { chordName } from './chord-name.js';
import { el } from './dom.js';
import { BARS, COMMON, numbersFor, progressionIn, withBars, withScale } from '../tools/progressions.js';

const copy = ({ numbers, minor, sevenths = numbers.map(() => false) }) => ({ numbers: [...numbers], minor, sevenths: [...sevenths] });
const same = (a, b) => JSON.stringify(copy(a)) === JSON.stringify(copy(b));

/** Starts from a progression, in the key on a pitch class. `onDone` gets the new one, unless you cancel. */
export function openProgressionBox({ progression, pc, onDone }) {
  let mine = copy(progression);
  let seventh = false; // whether the next chord is one
  let bar = 0; // the one the next chord goes in

  const bars = el('div', { className: 'edit-bars', role: 'group', ariaLabel: 'Bars' });
  const chords = el('div', { className: 'row edit-chords', role: 'group', ariaLabel: 'Chords' });
  const length = el('div');
  const scale = el('div');
  const common = COMMON.map((each) => el('button', { type: 'button', onclick: () => change(each) },
    el('span', {}, each.name),
    el('span', { className: 'numbers' }, each.numbers.length > 4 ? `${each.numbers.length} bars` : progressionIn(each, pc).numbers.join(' '))));

  function change(progression) {
    mine = copy(progression);
    bar = 0;
    draw();
  }

  function put(number) {
    mine.numbers[bar] = number;
    mine.sevenths[bar] = seventh;
    bar = (bar + 1) % mine.numbers.length;
    draw();
    [...chords.children][numbersFor(mine.minor).indexOf(number)].focus({ preventScroll: true });
  }

  const label = (number, chord) => [el('span', { className: 'chord-number' }, number), chordName(chord)];

  function draw() {
    const { chords: names, numbers } = progressionIn(mine, pc);
    bars.replaceChildren(...names.map((name, i) => el('button', {
      type: 'button',
      ariaPressed: String(i === bar),
      ariaLabel: `Bar ${i + 1}: ${name}`,
      onclick: () => { bar = i; draw(); bars.children[i].focus({ preventScroll: true }); },
    }, ...label(numbers[i], name))));
    const all = progressionIn({ numbers: numbersFor(mine.minor), minor: mine.minor, sevenths: numbersFor(mine.minor).map(() => seventh) }, pc);
    chords.replaceChildren(...all.chords.map((name, i) => el('button', {
      type: 'button',
      onclick: () => put(numbersFor(mine.minor)[i]),
    }, ...label(all.numbers[i], name))), el('button', {
      type: 'button',
      ariaLabel: 'Sevenths',
      ariaPressed: String(seventh),
      onclick: () => { seventh = !seventh; draw(); chords.lastChild.focus({ preventScroll: true }); },
    }, '+7'));
    pick(length, choices({
      legend: 'How many bars', name: 'custom-bars', value: mine.numbers.length, options: BARS.map((count) => [count, `${count} bars`]),
      onPick: (count) => { mine = withBars(mine, count); bar = Math.min(bar, count - 1); draw(); },
    }));
    pick(scale, choices({
      legend: 'Major or minor', name: 'custom-scale', value: mine.minor, options: [[false, 'Major'], [true, 'Minor']],
      onPick: (minor) => { mine = withScale(mine, minor); draw(); },
    }));
    common.forEach((button, i) => { button.ariaPressed = String(same(COMMON[i], mine)); });
  }
  /** Redraws a row of choices, keeping the keyboard's place in it. */
  function pick(place, fieldset) {
    const focused = place.contains(document.activeElement);
    place.replaceChildren(fieldset);
    if (focused) place.querySelector('input:checked').focus({ preventScroll: true });
  }
  draw();

  const dialog = el('dialog', { className: 'progression-box', ariaLabel: 'Your progression' },
    el('form', { method: 'dialog' },
      el('div', { className: 'edit-head' }, el('h2', {}, 'Your progression'), length, scale),
      bars,
      el('div', {}, el('p', { className: 'muted' }, 'Tap a chord to put it in the lit bar'), chords),
      el('div', {}, el('p', { className: 'muted' }, 'Or start from a common one'), el('div', { className: 'edit-common' }, ...common)),
      el('div', { className: 'row' },
        el('button', { type: 'submit', className: 'primary', value: 'done' }, 'Done'),
        el('button', { type: 'submit', value: 'cancel' }, 'Cancel'))));
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (dialog.returnValue === 'done') onDone(mine);
  });
  document.body.append(dialog);
  dialog.showModal();
}
