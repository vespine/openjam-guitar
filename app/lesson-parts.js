// A lesson laid out for playing: its neck, its instructions one part at a time, and its tab.

import { choices } from './choices.js';
import { el } from './dom.js';
import { lessonNeck, lessonPick, lessonTab } from './lessons.js';
import { centreOn, focusMark, fretboard, voicingModel } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

let label = 'note'; // what the dots say, kept from one chord and lesson to the next

/** `voicings` are the key's chords 1 to 6, for the buttons above the neck. */
export function lessonParts({ lesson, bpm, voicings }) {
  const guide = el('div', { className: 'panel guide' });
  const tab = el('div', { className: 'panel tab-area lesson-tab' }, tabBlock(lessonTab(lesson)), ...fingerings(lesson));

  const pages = [
    ['intro', 'Intro', lesson.intro],
    ['drill', 'Drill', lesson.drill.text, `Play it at ${bpm} BPM.`],
    ...lesson.steps.map((step, i) => [`step-${i}`, String(i + 1), step]),
    ['apply', 'Apply', lesson.apply, `Done when: ${lesson.done}`],
  ];

  /** Shows one page of the instructions: 'intro', 'drill', 'step-0'... or 'apply'. */
  function show(page, focus = false) {
    const [, , text, note] = pages.find(([id]) => id === page);
    guide.replaceChildren(
      choices({
        legend: 'Part of the lesson', name: 'guide', value: page,
        options: pages.map(([id, label]) => [id, label]),
        onPick: (id) => show(id, true),
      }),
      el('p', { className: 'guide-text' }, text),
      ...(note ? [el('p', { className: 'muted' }, note)] : []));
    if (focus) guide.querySelector('input:checked').focus({ preventScroll: true });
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

  show('intro');
  return { neck, guide, tab, show, draw: drawNeck };
}

export function fingerings({ chords }) {
  if (!chords) return [];
  return [el('div', { className: 'fingerings' },
    el('h4', {}, 'Fingers, low E to high e'),
    ...chords.map(({ name, fingers }) => el('div', {}, el('strong', {}, name), ` ${[...fingers].join(' ')}`)),
    el('p', { className: 'muted' }, '1 index, 2 middle, 3 ring, 4 little, 0 open, x not played'))];
}
