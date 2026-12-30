// The fretboard on Jam, its controls and its tab, as separate parts for the view to lay out.

import { choices } from './choices.js';
import { el } from './dom.js';
import { Follow } from './follow.js';
import { changePractice, practice } from './practice.js';
import { nearestShape, shapeWindows, shapesOf } from '../theory/caged.js';
import { keyName } from '../theory/keys.js';
import { MODES, centreOn, focusMark, fretboard, neckModel, pickLabel, picksFor, voicingModel } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

const root = () => keyName(practice.pc, 'major');

/**
 * `keyChord` returns the name of the key's own chord. `onChange` runs after the key or what to show changes, and should call `draw`.
 * `following` is whether the neck follows the band's chords. `onFollow` runs when what it follows changes.
 */
export function neckParts({ keyChord, following, onChange, onFollow }) {
  const follow = new Follow(following);
  // Another shape of a held chord. Otherwise chords stay near `practice.pick`, which is a shape of the key's major chord.
  let heldPick = null;

  const controls = el('div', { className: 'panel controls' });
  const tab = el('div', { className: 'panel tab-area' });
  const title = el('h3');
  const boardArea = el('div');
  const labels = choices({
    legend: 'Label dots with', name: 'jam-labels', value: practice.label,
    options: [['finger', 'Fingers'], ['note', 'Notes'], ['interval', 'Intervals']],
    onPick: (label) => { changePractice({ label }); drawNeck(); },
  });
  const modeButtons = ['follow', 'key'].map((mode) => el('button', {
    type: 'button',
    className: mode === 'key' ? 'stay' : '',
    value: mode,
    onclick: () => {
      settle();
      follow.choose(mode);
      drawNeck();
      onFollow();
    },
  }, 'Follow'));
  const neck = el('div', { className: 'neck-area' },
    el('div', { className: 'neck-head' }, title, labels,
      el('div', { className: 'row neck-modes', role: 'group', ariaLabel: 'While the band plays, show' }, ...modeButtons)),
    boardArea);

  /** The shape to show a chord in. */
  function shapeFor(chord) {
    if (heldPick) return heldPick;
    return practice.pick === 'all' ? 'all' : nearestShape(chord, shapeWindows(practice.pick, root())[0]);
  }

  /** Before letting go of a chord, stay in the part of the neck it was in. */
  function settle() {
    if (!heldPick) return;
    changePractice({ pick: heldPick === 'all' ? 'all' : nearestShape(root(), shapeWindows(heldPick, follow.shown)[0]) });
    heldPick = null;
  }

  /** Shows a shape or box, or 'all'. Picking a shape of the band's chord holds that chord. */
  function choosePick(pick) {
    if (practice.mode === 'chord' && follow.shown) {
      follow.hold();
      heldPick = pick;
      onFollow();
    } else {
      changePractice({ pick: pick === 'all' || practice.mode !== 'chord' ? pick : pick[0] });
    }
    drawNeck();
  }

  function change(changes, name) {
    changePractice(changes);
    onChange();
    document.querySelector(`input[name="jam-${name}"]:checked`).focus({ preventScroll: true });
  }

  /** The key or progression has changed, so a held chord may not be in it. */
  function release() {
    heldPick = null;
    follow.choose(follow.following ? 'follow' : 'key');
    onFollow();
  }

  /** Call once the parts are on the page. */
  function draw() {
    const { pc, mode, pick } = practice;
    controls.replaceChildren(
      choices({
        legend: 'Show', name: 'jam-mode', value: mode,
        options: Object.entries(MODES).map(([value, { label }]) => [value, label]),
        // Shapes and boxes are different lists, so a pick only carries over within one.
        onPick: (value) => {
          heldPick = null;
          change({ mode: value, pick: picksFor(value).includes(pick) ? pick : 'all' }, 'mode');
        },
      }),
      choices({
        legend: 'Key', name: 'jam-key', value: pc,
        options: Array.from({ length: 12 }, (_, value) => [value, keyName(value, MODES[mode].scale)]),
        onPick: (value) => change({ pc: value }, 'key'),
      }),
      choices({
        legend: mode === 'chord' ? 'CAGED shape' : 'Box', name: 'jam-pick',
        options: [['all', 'All'], ...picksFor(mode).map((value) => [value, pickLabel(value)])],
        // A minor chord's shapes have the same letters.
        onPick: (value) => choosePick(mode === 'chord' && value !== 'all' ? shapeNamed(value) : value),
      }));
    drawNeck();
  }

  const chordOnShow = () => follow.shown ?? keyChord();
  const shapeNamed = (letter) => shapesOf(chordOnShow()).find((shape) => shape[0] === letter);

  /** Only what depends on the chord, so the controls stay put while the band plays. */
  function drawNeck() {
    const { mode, label } = practice;
    const isChord = mode === 'chord';
    const model = isChord
      ? voicingModel({ name: chordOnShow() }, shapeFor(chordOnShow()))
      : neckModel({ ...practice, over: follow.shown });
    const pick = isChord ? model.pick : practice.pick;
    const hasFingers = isChord && pick !== 'all';
    const shown = label === 'finger' && !hasFingers ? 'note' : label;

    const board = fretboard(model, {
      label: shown,
      pick,
      onMark: (name, fret) => {
        choosePick(name === pick ? 'all' : name);
        focusMark(boardArea, fret);
      },
    });
    title.textContent = model.title;
    boardArea.replaceChildren(board);
    centreOn(board, model.windows);

    for (const input of labels.querySelectorAll('input')) {
      input.checked = input.value === shown;
      input.disabled = input.value === 'finger' && !hasFingers;
    }
    for (const button of modeButtons) button.ariaPressed = String(button.value === follow.mode);
    modeButtons[1].textContent = `Key of ${keyChord()}`;
    for (const input of controls.querySelectorAll('[name="jam-pick"]')) {
      const isShape = isChord && input.value !== 'all';
      input.checked = input.value === (isChord && pick !== 'all' ? pick[0] : String(pick));
      input.disabled = isShape && !shapeNamed(input.value);
    }
    tab.replaceChildren(
      el('div', { className: 'tab-head' }, el('h3', {}, pick === 'all' ? 'Tab' : pickLabel(pick)), dotKey({ root: 'Root', chord: 'Chord note', ...(MODES[mode].extra.length && { extra: 'Extra note' }) })),
      model.tab ? tabBlock(model.tab) : el('p', { className: 'muted' }, `Pick a ${isChord ? 'shape' : 'box'} to see its tab.`));
  }

  return {
    neck, controls, tab, draw, release, follow,
    /** The band is on this chord, or on none. */
    play(chord) {
      const before = follow.shown;
      follow.play(chord);
      if (follow.shown !== before) drawNeck();
    },
    /** Holds a chord, or lets go of it. */
    tap(chord) {
      settle();
      follow.tap(chord);
      drawNeck();
      onFollow();
    },
  };
}

/** What each kind of dot on the neck means, such as { root: 'Root' }. */
export function dotKey(kinds) {
  return el('div', { className: 'row muted key' }, ...Object.entries(kinds).map(([kind, text]) => (
    el('span', { className: 'key-entry' }, el('span', { className: `dot ${kind}` }), text))));
}
