// A lesson laid out for playing: its neck, its instructions one part at a time, and its tab.

import { choices } from './choices.js';
import { el } from './dom.js';
import { lessonNeck, lessonPick, lessonTab } from './lessons.js';
import { minutes, stepAt } from './steps.js';
import { centreOn, focusMark, fretboard, voicingModel } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

let label = 'note'; // what the dots say, kept from one chord and lesson to the next

/**
 * `voicings` are the key's chords 1 to 6, for the buttons above the neck.
 * `onBacking` runs when another page may need another backing, with how soon to change: see Arranger.change.
 */
export function lessonParts({ lesson, bpm, voicings, onBacking }) {
  const guide = el('div', { className: 'panel guide' });
  const tab = el('div', { className: 'panel tab-area lesson-tab' }, tabBlock(lessonTab(lesson)), ...fingerings(lesson));

  const pages = [
    ['intro', 'Intro', lesson.intro],
    ['drill', 'Drill', lesson.drill.text, `Play it at ${bpm} BPM.`],
    ...lesson.steps.map(({ text, seconds }, i) => [
      `step-${i}`, String(i + 1), text, `Step ${i + 1} of ${lesson.steps.length} · about ${minutes(seconds)}`]),
    ['apply', 'Apply', lesson.apply.text, `Done when: ${lesson.done}`],
  ];

  let page; // the one on show
  let following = true; // steps move on with the timer, until you pick one yourself

  const backings = {
    drill: lesson.drill.band,
    ...Object.fromEntries(lesson.steps.map(({ band }, i) => [`step-${i}`, band])),
    apply: lesson.apply.band,
  };
  /** What the band plays on this page. The session starts from the intro, so there it's the drill's. */
  const backing = () => ({ sound: 'pulse', ...backings[page === 'intro' ? 'drill' : page], countIn: true });

  /** Shows one page of the instructions: 'intro', 'drill', 'step-0'... or 'apply'. */
  function show(id, when = 'bar') {
    following = true;
    draw(id);
    onBacking(when);
  }

  /** Moves on to the step for this many seconds into Focus. */
  function follow(elapsed) {
    const step = `step-${stepAt(lesson.steps, elapsed)}`;
    if (!following || step === page) return;
    draw(step);
    onBacking('loop');
  }

  function draw(id) {
    page = id;
    const [, , text, note] = pages.find(([id]) => id === page);
    const buttons = choices({
      legend: 'Part of the lesson', name: 'guide', value: page,
      options: pages.map(([value, name]) => [value, name]),
      onPick: (picked) => {
        following = false;
        draw(picked);
        onBacking('bar');
        guide.querySelector('input:checked').focus({ preventScroll: true });
      },
    });
    buttons.querySelector('[value="step-0"]').parentElement.before(el('span', { className: 'muted steps-label' }, 'Focus'));
    guide.replaceChildren(
      buttons,
      el('p', { className: 'guide-text' }, text),
      ...(note ? [el('p', { className: 'muted' }, note)] : []));
  }

  let pick = lessonPick(lesson);
  let chord = null; // the chord picked above the neck, or null for the lesson's own neck
  const head = el('div', { className: 'neck-head' });
  const chordButtons = voicings.map((voicing, i) => el('button', {
    type: 'button',
    // Coloured like the neck: the home chord as a root, the lesson's others as chord notes.
    className: !voicing.taught ? '' : i === 0 ? 'home' : 'taught',
    onclick: () => {
      chord = chord === voicing ? null : voicing;
      if (lesson.neck.show === 'chord') pick = lessonPick(lesson);
      drawNeck();
    },
  }, el('span', { className: 'chord-number' }, String(i + 1)), voicing.name));
  const title = el('h3');
  const labels = el('div');
  // The chords come last, so they stay put when the labels gain a "Fingers" button.
  head.append(title, labels, el('div', { className: 'row chord-buttons', role: 'group', ariaLabel: 'Show a chord' }, ...chordButtons));
  const boardArea = el('div');
  const neck = el('div', { className: 'neck-area' }, head, boardArea);

  /** Marks the chord the band is on and the one after it, or neither. */
  function mark(playing) {
    chordButtons.forEach((button, i) => {
      const { name } = voicings[i];
      button.classList.toggle('playing', name === playing?.chord);
      button.classList.toggle('upcoming', name === playing?.upcoming && name !== playing.chord);
    });
  }

  function drawNeck(focus = false) {
    // In a lesson about a pentatonic, a chord shows which notes to land on. "Fingers" still shows how to play it.
    const overBox = chord && lesson.neck.show !== 'chord' && label !== 'finger';
    const model = chord && !overBox ? voicingModel(chord) : lessonNeck(lesson, { pick, over: chord?.name });
    // Only a chord has fingers. Without one, show notes, but remember the choice for the next chord.
    const shown = !chord && label === 'finger' ? 'note' : label;
    const board = fretboard(model, {
      label: shown,
      pick,
      onMark: (name, fret) => {
        pick = name === pick ? 'all' : name;
        drawNeck();
        focusMark(boardArea, fret);
      },
    });
    title.textContent = model.caption;
    chordButtons.forEach((button, i) => { button.ariaPressed = String(voicings[i] === chord); });
    labels.replaceChildren(choices({
      legend: 'Label dots with', name: 'lesson-labels', value: shown,
      options: [...(chord ? [['finger', 'Fingers']] : []), ['note', 'Notes'], ['interval', 'Intervals']],
      onPick: (value) => { label = value; drawNeck(true); },
    }));
    boardArea.replaceChildren(board);
    centreOn(board, model.windows);
    if (focus) labels.querySelector('input:checked').focus({ preventScroll: true });
  }

  draw('intro');
  return { neck, guide, tab, show, follow, backing, mark, draw: drawNeck };
}

export function fingerings({ chords }) {
  if (!chords) return [];
  const row = (name, fingers) => el('div', {}, el('strong', {}, name), ` ${[...fingers].join(' ')}`);
  return [el('div', { className: 'fingerings' },
    el('button', { type: 'button', ariaLabel: 'Fingers: what the numbers mean', onclick: openFingerKey }, 'Fingers', el('span', { className: 'muted' }, '?')),
    ...chords.flatMap(({ name, fingers, altFingers }) => [row(name, fingers), ...(altFingers ? [row(`${name} (alt)`, altFingers)] : [])]))];
}

function openFingerKey() {
  const meanings = [['1', 'Index finger'], ['2', 'Middle finger'], ['3', 'Ring finger'], ['4', 'Little finger'], ['0', 'Open string'], ['x', "Don't play this string"]];
  const dialog = el('dialog', { ariaLabel: 'Finger numbers' },
    el('form', { method: 'dialog' },
      el('h2', {}, 'Finger numbers'),
      el('p', {}, 'Read each chord from the low E string to the high e.'),
      el('dl', { className: 'finger-key' }, ...meanings.flatMap(([number, meaning]) => [el('dt', {}, number), el('dd', {}, meaning)])),
      el('div', { className: 'row' }, el('button', { type: 'submit', className: 'primary' }, 'Close'))));
  // A tap outside the box closes it too.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
