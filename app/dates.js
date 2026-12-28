/** A date as YYYY-MM-DD, in the player's own time zone. */
export function dayOf(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
}

/** How many sessions are in the current week, Monday to Sunday. */
export function countThisWeek(sessions, now = new Date()) {
  const daysSinceMonday = (now.getDay() + 6) % 7;
  const day = (offset) => dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday + offset));
  return sessions.filter((session) => session.day >= day(0) && session.day <= day(6)).length;
}
