// The export file: building it, and checking one before anything is imported.

const APP = 'openjam-guitar';
const VERSION = 1;

export function makeBackup({ sessions, settings }, now = new Date()) {
  return { app: APP, version: VERSION, exportedAt: now.toISOString(), settings, sessions };
}

export function parseBackup(text) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    file = null;
  }
  if (!isObject(file) || file.app !== APP || !Number.isInteger(file.version)) {
    throw new Error('That file is not an OpenJam Guitar backup.');
  }
  if (file.version > VERSION) {
    throw new Error('That backup was made by a newer version of the app. Update the app, then try again.');
  }
  if (!Array.isArray(file.sessions) || !file.sessions.every(isSession) || !isSettings(file.settings)) {
    throw new Error('That backup is damaged, so nothing was imported.');
  }
  const settings = {};
  if (file.settings.weeklyTarget !== undefined) settings.weeklyTarget = file.settings.weeklyTarget;
  return { sessions: file.sessions, settings };
}

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const optional = (v, check) => v === undefined || v === null || check(v);
const isText = (v) => typeof v === 'string';

function isSession(s) {
  return isObject(s)
    && isText(s.id) && s.id !== ''
    && Number.isFinite(s.ts) && !Number.isNaN(new Date(s.ts).getTime())
    && isText(s.day) && /^\d{4}-\d{2}-\d{2}$/.test(s.day)
    && optional(s.title, isText)
    && optional(s.note, isText)
    && optional(s.bpm, (v) => Number.isFinite(v) && v > 0)
    && optional(s.feel, (v) => [1, 2, 3].includes(v));
}

function isSettings(s) {
  return isObject(s)
    && (s.weeklyTarget === undefined
      || (Number.isInteger(s.weeklyTarget) && s.weeklyTarget >= 1 && s.weeklyTarget <= 7));
}
