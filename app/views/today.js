import { awake } from '../awake.js';
import { el } from '../dom.js';
import { neckParts } from '../neck-parts.js';
import { loadPractice, practice } from '../practice.js';
import { save } from '../storage.js';
import { metronomePanel } from '../../tools/metronome.js';
import { timerPanel } from '../../tools/timer.js';

let page;

export async function render(section) {
  // Leave the timer and pulse alone while either is going, but catch up with changes made on the Neck.
  if (page?.isBusy()) {
    page.refresh();
    return;
  }
  const { bpm } = await loadPractice();
  const session = timerPanel({ onRunning: (on) => awake.set('timer', on) });
  const pulse = metronomePanel({
    bpm,
    note: () => practice.pc,
    onTempo: (tempo) => save({ settings: { bpm: tempo } }).catch(console.error),
    onRunning: (on) => awake.set('pulse', on),
  });
  const { neck, controls, tab, draw } = neckParts('today', pulse.refresh);
  section.replaceChildren(el('div', { className: 'practice' },
    el('div', { className: 'practice-head' },
      el('p', { className: 'muted' }, 'Free practice, until the lessons arrive'),
      el('h2', {}, 'Today')),
    session.panel, neck, controls, tab, pulse.panel));
  draw();
  page = {
    isBusy: () => pulse.metronome.running || ['running', 'paused'].includes(session.timer.state().status),
    refresh: () => { draw(); pulse.refresh(); },
  };
}
