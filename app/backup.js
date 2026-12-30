// The export file: building it, and checking one before anything is imported.

import { SOUNDS } from '../tools/arranger.js';
import { NOTES_SHOWN } from '../tools/fretboard.js';
import { PROGRESSIONS, isProgression } from '../tools/progressions.js';
import { arePresets, BAND_HIGHEST, PRESETS } from '../tools/band-settings.js';

const APP = 'openjam-guitar';
const VERSION = 1;

// Settings that can be imported, with the lowest and highest whole number each allows.
const SETTINGS = {
  weeklyTarget: [1, 7],
  pulseNote: [0, 11],
  bandLevel: [0, SOUNDS.length - 1], // the most to hear in lessons
  jamLevel: [0, SOUNDS.length - 1],
  jamProgression: [0, PROGRESSIONS.length], // the last is your own
  neckFollow: [0, 1], // whether a lesson's neck follows the band's chords
  jamFollow: [0, 1],
  notesStrings: [1, 63], // one bit for each string, low E first
  notesShow: [0, Object.keys(NOTES_SHOWN).length - 1],
  notesLevel: [0, SOUNDS.length - 1],
  bandPreset: [0, PRESETS - 1],
  ...Object.fromEntries(Object.entries(BAND_HIGHEST).map(([key, highest]) => [key, [0, highest]])),
};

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
  for (const name of Object.keys(SETTINGS)) {
    if (file.settings[name] !== undefined) settings[name] = file.settings[name];
  }
  for (const name of ['bandPresets', 'jamCustom']) {
    if (file.settings[name] !== undefined) settings[name] = file.settings[name];
  }
  return { sessions: file.sessions, settings };
}

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const optional = (v, check) => v === undefined || v === null || check(v);
const isText = (v) => typeof v === 'string';
const isYesNo = (v) => typeof v === 'boolean';

function isSession(s) {
  return isObject(s)
    && isText(s.id) && s.id !== ''
    && Number.isFinite(s.ts) && !Number.isNaN(new Date(s.ts).getTime())
    && isText(s.day) && /^\d{4}-\d{2}-\d{2}$/.test(s.day)
    && optional(s.title, isText)
    && optional(s.note, isText)
    && optional(s.lesson, isText)
    && optional(s.review, isYesNo)
    && optional(s.repeat, isYesNo)
    && optional(s.bpm, (v) => Number.isFinite(v) && v > 0)
    && optional(s.feel, (v) => [1, 2, 3].includes(v));
}

function isSettings(s) {
  return isObject(s)
    && (s.bandPresets === undefined || arePresets(s.bandPresets))
    && (s.jamCustom === undefined || isProgression(s.jamCustom))
    && Object.entries(SETTINGS).every(([name, [low, high]]) => (
    s[name] === undefined || (Number.isInteger(s[name]) && s[name] >= low && s[name] <= high)));
}
