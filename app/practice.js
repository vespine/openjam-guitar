// What you're practising: the key on the Jam and Notes tabs, and the shape on Jam. Today sets them to match its lesson.
// `minor` is whether the Notes tab's scale is minor.
// `lessonMinor` is whether a new lesson is in a minor key, until Jam has seen it.

import { getSettings, save } from './storage.js';

export const practice = { pc: 4, mode: 'chord', pick: 'all', label: 'note', minor: false, lessonMinor: null };

export async function loadPractice() {
  const settings = await getSettings();
  practice.pc = settings.pulseNote;
  return settings;
}

export function changePractice(changes) {
  Object.assign(practice, changes);
  // The metronome is tuned to the key, so they are saved as one setting.
  if ('pc' in changes) save({ settings: { pulseNote: practice.pc } }).catch(console.error);
}
