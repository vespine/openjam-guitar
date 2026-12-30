// The timed steps that fill the Drill and Focus parts of a lesson.

const DRILL_SECONDS = 180;

/** The jobs in a lesson's drill: its steps or, without any, one job for the whole time. */
export function drillSteps({ drill }) {
  const { startBpm, steps, ...job } = drill;
  return steps ?? [{ ...job, seconds: DRILL_SECONDS }];
}

/** Which step to be on, by the seconds since its part started. */
export function stepAt(steps, elapsed) {
  let end = 0;
  const i = steps.findIndex(({ seconds }) => elapsed < (end += seconds));
  return i === -1 ? steps.length - 1 : i;
}

/** The page of a lesson for a moment in the session, as the timer says it: { part, elapsed }. */
export function pageAt(lesson, { part, elapsed }) {
  if (part === 0) return `drill-${stepAt(drillSteps(lesson), elapsed)}`;
  return part === 1 ? `step-${stepAt(lesson.steps, elapsed)}` : 'apply';
}

/** A strumming pattern such as 'D-DU-UDU' as [count, way], two for each beat. The way is 'down', 'up', 'thick' or 'thin'
    for down on only those strings, or null. */
export function strumBeats(strum) {
  return [...strum].map((each, i) => [i % 2 ? 'and' : String(i / 2 + 1), { D: 'down', U: 'up', L: 'thick', H: 'thin' }[each] ?? null]);
}

/** A length in words: '30 seconds', '1½ min'. */
export function minutes(seconds) {
  if (seconds < 60) return `${seconds} seconds`;
  return `${Math.floor(seconds / 60)}${seconds % 60 === 30 ? '½' : ''} min`;
}
