// What you're practising: the key and shape on the Jam tab. Today sets them to match its lesson.

import { getSettings, save } from './storage.js';

export const practice = { pc: 4, mode: 'chord', pick: 'all', intervals: false };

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
