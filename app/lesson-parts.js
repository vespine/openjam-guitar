// A lesson laid out for playing: its neck, its instructions one part at a time, and its tab.

import { choices } from './choices.js';
import { el } from './dom.js';
import { lessonNeck, lessonTab } from './lessons.js';
import { centreOn, fretboard } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

export function lessonParts({ lesson, bpm }) {
  const model = lessonNeck(lesson);
  const neck = el('div', { className: 'neck-area' });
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

  let intervals = false;
  function drawNeck(focus = false) {
    const board = fretboard(model, { intervals });
    neck.replaceChildren(
      el('div', { className: 'neck-head' },
        el('h3', {}, model.caption),
        choices({
          legend: 'Label dots with', name: 'lesson-labels', value: intervals,
          options: [[false, 'Notes'], [true, 'Intervals']],
          onPick: (value) => { intervals = value; drawNeck(true); },
        })),
      board);
    centreOn(board, model.windows);
    if (focus) neck.querySelector('input:checked').focus({ preventScroll: true });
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
