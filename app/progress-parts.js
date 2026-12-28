// The Log's progress panels: every lesson at a glance, and the tempo chart of one of them.

import { el } from './dom.js';
import { feelName, sessionDate } from './session-text.js';
import { lessonProgress, tempoScale } from './progress.js';

const MOST_POINTS = 10; // the latest ones, so each is wide enough to tap
const SVG = 'http://www.w3.org/2000/svg';

let openId; // the lesson on the chart, kept while the app is open

/** Two panels: the map of lessons, and the chart of the one picked. */
export function progressParts(modules, sessions) {
  const units = modules.flatMap((module) => module.units);
  const lessons = units.flatMap((unit) => unit.lessons);
  const progress = new Map(lessons.map((lesson) => [lesson, lessonProgress(lesson, sessions)]));
  const latest = sessions.findLast(({ lesson }) => lessons.some(({ id }) => id === lesson))?.lesson;
  const chart = el('div', { className: 'panel tempo-chart' });
  const buttons = new Map();

  function show(lesson) {
    openId = lesson.id;
    for (const [each, button] of buttons) button.ariaPressed = String(each === lesson);
    chart.replaceChildren(...tempoChart(lesson, progress.get(lesson)));
  }

  const finished = [...progress.values()].filter(({ state }) => state === 'finished').length;
  const map = el('div', { className: 'panel lesson-map' },
    el('h3', {}, `${finished} of ${lessons.length} lessons finished`),
    ...units.map((unit) => el('div', { className: 'map-unit', role: 'group', ariaLabel: unit.title },
      el('div', { className: 'muted' }, unit.title),
      el('div', { className: 'map-row' }, ...unit.lessons.map((lesson) => {
        const { state, best } = progress.get(lesson);
        const tempo = best ? ` ${best}` : '';
        const button = el('button', {
          type: 'button',
          className: state,
          ariaLabel: `${lesson.title}: ${{ new: 'not played yet', started: 'started', finished: 'finished' }[state]}${best ? `, best ${best} BPM` : ''}`,
          onclick: () => show(lesson),
        }, el('span', { className: 'map-name' }, shortTitle(lesson)),
        el('strong', {}, { new: '–', started: `…${tempo}`, finished: `✓${tempo}` }[state]));
        buttons.set(lesson, button);
        return button;
      })))),
    el('p', { className: 'muted' }, '✓ finished · … started · the number is your best clean tempo'));

  show(lessons.find(({ id }) => id === openId) ?? lessons.find(({ id }) => id === latest) ?? lessons[0]);
  return [map, chart];
}

/** 'Key of E: the chords' is 'the chords' beside its key. */
const shortTitle = ({ title }) => title.split(': ').at(-1);

function tempoChart(lesson, { best, plays }) {
  const heading = el('h3', {}, lesson.title);
  const timed = plays.filter(({ bpm }) => bpm);
  if (!timed.length) {
    return [heading, el('p', { className: 'muted' }, plays.length ? 'No tempo logged yet.' : 'Not played yet. Your tempo will show here once you log it.')];
  }
  const shown = timed.slice(-MOST_POINTS);
  const { low, high, ticks } = tempoScale(shown.map(({ bpm }) => bpm));
  const across = (i) => ((i + 0.5) / shown.length) * 100;
  const down = (bpm) => ((high - bpm) / (high - low)) * 100;

  const line = document.createElementNS(SVG, 'svg');
  line.setAttribute('viewBox', '0 0 100 100');
  line.setAttribute('preserveAspectRatio', 'none');
  line.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG, 'polyline');
  path.setAttribute('points', shown.map(({ bpm }, i) => `${across(i)},${down(bpm)}`).join(' '));
  line.append(path);

  const details = el('p', { className: 'play-details', role: 'status' });
  const points = shown.map((play, i) => {
    const point = el('button', {
      type: 'button',
      className: 'play',
      ariaLabel: `${sessionDate(play)}: ${play.bpm} BPM${play.feel ? `, ${feelName(play)}` : ''}`,
      onclick: () => pick(i),
      onpointerenter: ({ pointerType }) => { if (pointerType === 'mouse') pick(i); },
    }, el('span', { className: `play-dot feel-${play.feel ?? 0}` }));
    point.style.left = `${across(i)}%`;
    point.style.width = `${100 / shown.length}%`;
    point.firstChild.style.top = `${down(play.bpm)}%`;
    return point;
  });
  function pick(i) {
    const play = shown[i];
    points.forEach((point, each) => { point.ariaPressed = String(each === i); });
    details.replaceChildren(el('strong', {}, `${play.bpm} BPM`),
      ` ${[sessionDate(play), play.review && 'Review', play.feel && feelName(play), play.note].filter(Boolean).join(' · ')}`);
  }
  pick(shown.length - 1);

  const day = ({ ts }) => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const plot = el('div', { className: 'plot' },
    ...ticks.map((tick) => {
      const mark = el('div', { className: 'tick muted' }, String(tick));
      mark.style.top = `${down(tick)}%`;
      return mark;
    }),
    el('div', { className: 'plot-area' }, line, ...points));
  return [
    heading,
    el('p', { className: 'muted' }, `Best clean tempo: ${best} BPM${timed.length > shown.length ? ` · the last ${shown.length} of ${timed.length} sessions` : ''}`),
    plot,
    el('div', { className: 'plot-dates muted' }, ...(shown.length > 1 ? [el('span', {}, day(shown[0])), el('span', {}, day(shown.at(-1)))] : [el('span', {}, 'Play it again to see your tempo change.')])),
    details,
    el('div', { className: 'row muted key' }, ...[1, 2, 3].map((feel) => (
      el('span', { className: 'key-entry' }, el('span', { className: `play-dot feel-${feel}` }), feelName({ feel }))))),
  ];
}
