// Which lesson comes next. The log is the only record of progress, so there is nothing else to keep in step.

import { clampBpm } from '../tools/metronome.js';

const NEW_BETWEEN_REVIEWS = 3; // so every fourth session is a review
const REVIEW_FASTER_BY = 5;

/** What to play next: { lesson, review, bpm }. `lessons` is in path order. */
export function nextSession(lessons, sessions) {
  const played = inOrder(sessions).filter((session) => lessons.some(({ id }) => id === session.lesson));
  const finished = lessons.filter((lesson) => isFinished(lesson, played));
  const unfinished = lessons.find((lesson) => !finished.includes(lesson));

  const sinceReview = played.length - 1 - played.findLastIndex((session) => session.review);
  const lastPlayed = (lesson) => played.findLastIndex((session) => session.lesson === lesson.id);
  const [toReview] = finished
    .filter((lesson) => lesson.id !== played.at(-1).lesson)
    .sort((a, b) => lastPlayed(a) - lastPlayed(b));

  if (toReview && (sinceReview >= NEW_BETWEEN_REVIEWS || !unfinished)) return plan(toReview, played, true);
  return plan(unfinished ?? finished[0], played, !unfinished);
}

/** The lessons in path order, starting with the list played last. `lists` has the lessons of each module. A review doesn't count. */
export function lastModuleFirst(lists, sessions) {
  const last = inOrder(sessions).findLast(({ lesson, review }) => !review && lists.flat().some(({ id }) => id === lesson));
  const current = lists.find((list) => list.some(({ id }) => id === last?.lesson));
  return [...(current ?? []), ...lists.filter((list) => list !== current).flat()];
}

/** The same for a lesson picked by hand. */
export function chosenSession(lesson, sessions) {
  const played = inOrder(sessions);
  return plan(lesson, played, isFinished(lesson, played));
}

export const inOrder = (sessions) => sessions.toSorted((a, b) => a.ts - b.ts);

export const isFinished = (lesson, played) => played.some((session) => session.lesson === lesson.id && !session.repeat);

function plan(lesson, played, review) {
  const last = played.findLast((session) => session.lesson === lesson.id && session.bpm);
  const bpm = last?.bpm ?? lesson.drill.startBpm;
  return { lesson, review, bpm: clampBpm(bpm + (review ? REVIEW_FASTER_BY : 0)) };
}
