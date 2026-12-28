// What the log says about each lesson: whether it's finished, and how its tempo has changed.

import { inOrder, isFinished } from './path.js';

const ROUGH = 1;
const MOST_TICKS = 7;

/** { state: 'new', 'started' or 'finished', best, plays }. `plays` are its sessions, oldest first. */
export function lessonProgress(lesson, sessions) {
  const plays = inOrder(sessions).filter((session) => session.lesson === lesson.id);
  const timed = plays.filter(({ bpm }) => bpm);
  // The best tempo should be a clean one, if there is one.
  const clean = timed.filter(({ feel }) => feel !== ROUGH);
  const best = Math.max(...(clean.length ? clean : timed).map(({ bpm }) => bpm));
  return {
    state: !plays.length ? 'new' : isFinished(lesson, plays) ? 'finished' : 'started',
    best: timed.length ? best : null,
    plays,
  };
}

/** Round numbers around some tempos, for the side of a chart: { low, high, ticks }. */
export function tempoScale(tempos) {
  for (const step of [10, 20, 50]) {
    const low = step * (Math.ceil(Math.min(...tempos) / step) - 1);
    const high = step * (Math.floor(Math.max(...tempos) / step) + 1);
    const ticks = Array.from({ length: (high - low) / step + 1 }, (_, i) => low + i * step);
    if (ticks.length <= MOST_TICKS) return { low, high, ticks };
  }
  throw new RangeError(`Tempos too far apart: ${tempos}`);
}
