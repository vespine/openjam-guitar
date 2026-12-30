// The timed steps that fill the Focus part of a lesson.

/** Which step to be on, by the seconds since Focus started. */
export function stepAt(steps, elapsed) {
  let end = 0;
  const i = steps.findIndex(({ seconds }) => elapsed < (end += seconds));
  return i === -1 ? steps.length - 1 : i;
}

/** The page of a lesson for a moment in the session, as the timer says it: { part, elapsed }. */
export function pageAt(steps, { part, elapsed }) {
  return ['drill', `step-${stepAt(steps, elapsed)}`, 'apply'][part];
}

/** A length in words: '30 seconds', '1½ min'. */
export function minutes(seconds) {
  if (seconds < 60) return `${seconds} seconds`;
  return `${Math.floor(seconds / 60)}${seconds % 60 === 30 ? '½' : ''} min`;
}
