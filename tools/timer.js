// The 10-minute session timer: 3 minutes of drill, 5 of focus, 2 of applying it.

import { el } from '../app/dom.js';
import { frequency } from '../theory/notes.js';
import { openAudio, pulse } from './sound.js';

const PARTS = [
  { name: 'Drill', seconds: 180 },
  { name: 'Focus', seconds: 300 },
  { name: 'Apply', seconds: 120 },
];

// Keeps one running total and works everything else out from it,
// so it is still right after the screen has been off for a while.
export class SessionTimer {
  parts = PARTS;
  #now;
  #before = 0; // seconds counted before the last start
  #startedAt = null;
  #used = false;

  constructor({ now = Date.now } = {}) {
    this.#now = now;
  }

  get #total() {
    return PARTS.reduce((sum, part) => sum + part.seconds, 0);
  }

  get #elapsed() {
    const running = this.#startedAt === null ? 0 : (this.#now() - this.#startedAt) / 1000;
    return Math.min(this.#total, this.#before + running);
  }

  start() {
    if (this.#elapsed >= this.#total) this.reset();
    if (this.#startedAt !== null) return;
    this.#startedAt = this.#now();
    this.#used = true;
  }

  pause() {
    this.#before = this.#elapsed;
    this.#startedAt = null;
  }

  next() {
    const { part } = this.state();
    this.#before = PARTS.slice(0, part + 1).reduce((sum, { seconds }) => sum + seconds, 0);
    if (this.#startedAt !== null) this.#startedAt = this.#now();
  }

  reset() {
    this.#before = 0;
    this.#startedAt = null;
    this.#used = false;
  }

  state() {
    const elapsed = this.#elapsed;
    let start = 0;
    let part = 0;
    while (part < PARTS.length - 1 && elapsed >= start + PARTS[part].seconds) start += PARTS[part++].seconds;
    const inPart = elapsed - start;
    let status = 'ready';
    if (elapsed >= this.#total) status = 'done';
    else if (this.#startedAt !== null) status = 'running';
    else if (this.#used) status = 'paused';
    return {
      status,
      part,
      elapsed: inPart,
      remaining: PARTS[part].seconds - inPart,
      progress: PARTS.map(({ seconds }, i) => (i < part ? 1 : i > part ? 0 : inPart / seconds)),
    };
  }
}

export function clock(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** Two soft rising notes, for the end of a part. */
function chime() {
  const audio = openAudio();
  [64, 71].forEach((midi, i) => pulse(audio, audio.currentTime + 0.05 + i * 0.25, frequency(midi)));
}

/** The timer with its controls. `onChange` gets the new and the last state when the status or part changes, and whether
    "Next part" was tapped.
    `onTick` gets the state several times a second while it runs. */
export function timerPanel({ onChange, onTick }) {
  const timer = new SessionTimer();
  let shown = timer.state();
  let ticking;

  const name = el('div', { className: 'part-name', role: 'status' });
  const time = el('div', { className: 'clock', role: 'timer' });
  const bars = timer.parts.map(() => el('span', { className: 'bar-fill' }));
  const button = (text, onclick) => el('button', { type: 'button', onclick }, text);
  const go = button('', () => {
    openAudio();
    if (timer.state().status === 'running') timer.pause();
    else timer.start();
    draw();
  });
  go.classList.add('primary');
  const next = button('Next part', () => { timer.next(); draw(true); });
  const reset = button('Reset', resetTimer);
  function resetTimer() {
    timer.reset();
    draw();
  }

  function pause() {
    if (timer.state().status !== 'running') return;
    timer.pause();
    draw();
  }

  function draw(byHand = false) {
    const state = timer.state();
    const moved = state.part > shown.part || (state.status === 'done' && shown.status !== 'done');
    if (moved) chime();
    const before = shown;
    shown = state;

    const part = timer.parts[state.part].name;
    const text = { ready: '10-minute session', running: part, paused: `${part} (paused)`, done: 'Session done' }[state.status];
    // Only touched when it changes, so screen readers don't repeat it.
    if (name.textContent !== text) name.textContent = text;
    time.textContent = state.status === 'ready' ? '10:00' : clock(state.remaining);
    bars.forEach((bar, i) => { bar.style.width = `${state.progress[i] * 100}%`; });
    go.textContent = { ready: 'Start', running: 'Pause', paused: 'Resume', done: 'Restart' }[state.status];
    next.disabled = state.status === 'ready' || state.status === 'done';
    reset.disabled = state.status === 'ready';

    clearTimeout(ticking);
    if (state.status === 'running') ticking = setTimeout(() => draw(), 200);
    if (state.status !== before.status || state.part !== before.part) onChange(state, before, byHand);
    if (state.status === 'running') onTick(state);
  }
  draw();

  const panel = el('div', { className: 'panel timer' },
    el('div', { className: 'timer-top' }, name, time, el('div', { className: 'row' }, go, next, reset)),
    el('div', { className: 'parts' }, ...timer.parts.map((part, i) => el('div', { style: `flex-grow: ${part.seconds}` },
      el('div', { className: 'bar' }, bars[i]),
      el('div', { className: 'muted' }, `${part.name} ${part.seconds / 60} min`)))));
  return { panel, timer, pause, reset: resetTimer };
}
