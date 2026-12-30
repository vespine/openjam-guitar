// The 10-minute session timer: 3 minutes of drill, 5 of focus, 2 of applying it.

import { el } from '../app/dom.js';
import { frequency } from '../theory/notes.js';
import { openAudio, pulse } from './sound.js';

const PARTS = [
  { name: 'Drill', seconds: 180 },
  { name: 'Focus', seconds: 300 },
  { name: 'Apply', seconds: 120 },
];
const TOTAL = PARTS.reduce((sum, part) => sum + part.seconds, 0);
const LAST = TOTAL - 5; // the latest moment you can go to, so the session never ends by accident
const KEY_STEP = 10; // seconds for each press of an arrow key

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

  get #elapsed() {
    const running = this.#startedAt === null ? 0 : (this.#now() - this.#startedAt) / 1000;
    return Math.min(TOTAL, this.#before + running);
  }

  start() {
    if (this.#elapsed >= TOTAL) this.reset();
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

  /** Goes to a moment, in seconds since the start. If it's running it carries on from there. */
  seek(seconds) {
    if (this.#elapsed >= TOTAL) this.pause();
    this.#before = Math.min(LAST, Math.max(0, seconds));
    if (this.#startedAt !== null) this.#startedAt = this.#now();
    if (this.#before > 0) this.#used = true;
  }

  reset() {
    this.#before = 0;
    this.#startedAt = null;
    this.#used = false;
  }

  /** Where the session is, or what it would look like at another moment. */
  state(elapsed = this.#elapsed) {
    let start = 0;
    let part = 0;
    while (part < PARTS.length - 1 && elapsed >= start + PARTS[part].seconds) start += PARTS[part++].seconds;
    const inPart = elapsed - start;
    let status = 'ready';
    if (elapsed >= TOTAL) status = 'done';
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

/** The timer with its controls. `onChange` gets the new and the last state when the status or part changes.
    `onTick` gets the state several times a second while it runs, and `onSeek` after going to another moment on the timeline. */
export function timerPanel({ onChange, onTick, onSeek }) {
  const timer = new SessionTimer();
  let shown = timer.state();
  let ticking;
  let dragging = null; // the moment under your finger, while it's on the timeline

  const name = el('div', { className: 'part-name', role: 'status' });
  const time = el('div', { className: 'clock', role: 'timer' });
  const bars = timer.parts.map(() => el('span', { className: 'bar-fill' }));
  const handles = timer.parts.map(() => el('span', { className: 'handle' }));
  const button = (text, onclick) => el('button', { type: 'button', onclick }, text);
  const go = button('', () => {
    openAudio();
    if (timer.state().status === 'running') timer.pause();
    else timer.start();
    draw();
  });
  go.classList.add('primary');
  const next = button('Next part', () => { timer.next(); draw(); });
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

  function draw({ quietly = false } = {}) {
    const state = timer.state();
    const moved = state.part > shown.part || (state.status === 'done' && shown.status !== 'done');
    if (moved && !quietly) chime();
    const before = shown;
    shown = state;
    show(dragging === null ? state : timer.state(dragging));
    next.disabled = state.status === 'ready' || state.status === 'done';
    reset.disabled = state.status === 'ready';

    clearTimeout(ticking);
    if (state.status === 'running') ticking = setTimeout(() => draw(), 200);
    if (state.status !== before.status || state.part !== before.part) onChange(state, before);
    if (state.status === 'running') onTick(state);
  }

  /** The clock and the timeline at a moment: the real one, or the one under your finger. */
  function show(state) {
    const part = timer.parts[state.part].name;
    const text = { ready: '10-minute session', running: part, paused: `${part} (paused)`, done: 'Session done' }[state.status];
    // Only touched when it changes, so screen readers don't repeat it.
    if (name.textContent !== text) name.textContent = text;
    time.textContent = state.status === 'ready' && dragging === null ? '10:00' : clock(state.remaining);
    bars.forEach((bar, i) => { bar.style.width = `${state.progress[i] * 100}%`; });
    handles.forEach((handle, i) => {
      handle.hidden = i !== state.part;
      handle.style.left = `${state.progress[i] * 100}%`;
    });
    const seconds = startOf(state.part) + state.elapsed;
    timeline.setAttribute('aria-valuenow', Math.round(seconds));
    timeline.setAttribute('aria-valuetext', `${part}, ${clock(state.remaining)} left`);
    go.textContent = { ready: 'Start', running: 'Pause', paused: 'Resume', done: 'Restart' }[state.status];
  }

  const startOf = (part) => timer.parts.slice(0, part).reduce((sum, { seconds }) => sum + seconds, 0);
  function seek(seconds) {
    timer.seek(seconds);
    draw({ quietly: true });
    onSeek(timer.state());
  }

  const timeline = el('div', { className: 'parts', role: 'slider', tabIndex: 0, ariaLabel: 'Go to a moment in the session' },
    ...timer.parts.map((part, i) => el('div', { style: `flex-grow: ${part.seconds}` },
      el('div', { className: 'track' }, el('div', { className: 'bar' }, bars[i]), handles[i]),
      el('div', { className: 'muted' }, `${part.name} ${part.seconds / 60} min`))));
  timeline.setAttribute('aria-valuemin', 0);
  timeline.setAttribute('aria-valuemax', TOTAL);

  /** The moment at a place on the timeline. The gap after a part counts as its end. */
  function momentAt(x) {
    const boxes = [...timeline.children].map((part) => part.getBoundingClientRect());
    const part = Math.max(0, boxes.findLastIndex(({ left }) => x >= left));
    const along = Math.min(1, Math.max(0, (x - boxes[part].left) / boxes[part].width));
    return Math.min(LAST, startOf(part) + along * timer.parts[part].seconds);
  }
  // It only goes there when you let go, so the band doesn't jump about while you look for the place.
  timeline.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    timeline.setPointerCapture(event.pointerId);
    dragging = momentAt(event.clientX);
    show(timer.state(dragging));
  });
  timeline.addEventListener('pointermove', (event) => {
    if (dragging === null) return;
    dragging = momentAt(event.clientX);
    show(timer.state(dragging));
  });
  timeline.addEventListener('pointerup', () => {
    if (dragging === null) return;
    const moment = dragging;
    dragging = null;
    seek(moment);
  });
  timeline.addEventListener('pointercancel', () => { dragging = null; draw(); });
  timeline.addEventListener('keydown', (event) => {
    const by = { ArrowLeft: -KEY_STEP, ArrowDown: -KEY_STEP, ArrowRight: KEY_STEP, ArrowUp: KEY_STEP }[event.key];
    if (!by) return;
    event.preventDefault();
    const { part, elapsed } = timer.state();
    seek(startOf(part) + elapsed + by);
  });
  draw();

  const panel = el('div', { className: 'panel timer' },
    el('div', { className: 'timer-top' }, name, time, el('div', { className: 'row' }, go, next, reset)),
    timeline);
  return { panel, timer, pause, reset: resetTimer };
}
