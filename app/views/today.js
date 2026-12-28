import { el } from '../dom.js';
import { getSettings, save } from '../storage.js';
import { metronomePanel } from '../../tools/metronome.js';

let metronome;

export async function render(section) {
  // Leave the page alone while something on it is running.
  if (metronome?.running) return;
  const settings = await getSettings();
  const pulse = metronomePanel({ ...settings, onChange: (settings) => save({ settings }).catch(console.error) });
  metronome = pulse.metronome;
  section.replaceChildren(
    el('h2', {}, 'Today'),
    el('p', { className: 'muted' }, 'Lessons are on their way. Until then, use these for your own practice.'),
    pulse.panel,
  );
}
