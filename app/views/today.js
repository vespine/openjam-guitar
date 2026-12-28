import { el } from '../dom.js';
import { getSettings, save } from '../storage.js';
import { metronomePanel } from '../../tools/metronome.js';
import { timerPanel } from '../../tools/timer.js';

let metronome;
let timer;

export async function render(section) {
  // Leave the page alone while a session or the metronome is going.
  if (metronome?.running || ['running', 'paused'].includes(timer?.state().status)) return;
  const settings = await getSettings();
  const pulse = metronomePanel({ ...settings, onChange: (settings) => save({ settings }).catch(console.error) });
  metronome = pulse.metronome;
  const session = timerPanel();
  timer = session.timer;
  section.replaceChildren(
    el('h2', {}, 'Today'),
    el('p', { className: 'muted' }, 'Lessons are on their way. Until then, use these for your own practice.'),
    el('div', { className: 'tools' }, session.panel, pulse.panel),
  );
}
