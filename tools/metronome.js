// A metronome that plays a soft pulse tuned to the key instead of a click.

import { choices } from '../app/choices.js';
import { el } from '../app/dom.js';
import { keyName } from '../theory/keys.js';
import { frequency } from '../theory/notes.js';
import { openAudio, pulse } from './sound.js';

const BEATS = 4;
const MIDDLE_C = 60;
const AHEAD = 0.12; // seconds of beats handed to the audio clock at a time
const CHECK_EVERY = 25; // milliseconds
const TAP_GAP = 2500; // milliseconds without a tap before a new count starts

export const clampBpm = (bpm) => Math.min(260, Math.max(30, Math.round(bpm)));

/** The octave from middle C carries on tablet speakers. Beat 1 is the same note an octave up. */
export function pulseMidi(note, beat) {
  return MIDDLE_C + note + (beat % BEATS === 0 ? 12 : 0);
}

/** The beats due before `now + ahead`, and where to carry on from. */
export function takeBeats({ time, beat }, { now, ahead, bpm }) {
  const gap = 60 / bpm;
  const beats = [];
  for (; time < now + ahead; time += gap, beat++) {
    if (time >= now) beats.push({ time, beat });
  }
  return { beats, next: { time, beat } };
}

export function addTap(taps, now) {
  return taps.length && now - taps.at(-1) > TAP_GAP ? [now] : [...taps.slice(-7), now];
}

export function tapTempo(taps) {
  if (taps.length < 2) return null;
  return clampBpm(60000 / ((taps.at(-1) - taps[0]) / (taps.length - 1)));
}

export class Metronome {
  #next;
  #timer = null;
  #onBeat;

  constructor({ bpm, note, onBeat }) {
    this.bpm = bpm;
    this.note = note;
    this.#onBeat = onBeat;
  }

  get running() {
    return this.#timer !== null;
  }

  start() {
    const audio = openAudio();
    this.#next = { time: audio.currentTime + 0.06, beat: 0 };
    this.#timer = setInterval(() => this.#play(audio), CHECK_EVERY);
    this.#play(audio);
  }

  stop() {
    clearInterval(this.#timer);
    this.#timer = null;
  }

  #play(audio) {
    const { beats, next } = takeBeats(this.#next, { now: audio.currentTime, ahead: AHEAD, bpm: this.bpm });
    this.#next = next;
    for (const { time, beat } of beats) {
      pulse(audio, time, frequency(pulseMidi(this.note, beat)));
      setTimeout(() => { if (this.running) this.#onBeat(beat % BEATS); }, (time - audio.currentTime) * 1000);
    }
  }
}

/** The metronome with its controls. `onChange` gets { bpm } or { pulseNote } to save. */
export function metronomePanel({ bpm, pulseNote, onChange }) {
  const lights = Array.from({ length: BEATS }, () => el('span', { className: 'beat' }));
  const light = (beat) => lights.forEach((dot, i) => dot.classList.toggle('on', i === beat));
  const metronome = new Metronome({ bpm, note: pulseNote, onBeat: light });

  const tempo = el('input', { type: 'number', className: 'tempo', inputMode: 'numeric', min: 30, max: 260, value: bpm, ariaLabel: 'Beats per minute' });
  const setTempo = (value) => {
    metronome.bpm = clampBpm(value);
    tempo.value = metronome.bpm;
    onChange({ bpm: metronome.bpm });
  };
  tempo.addEventListener('change', () => setTempo(tempo.valueAsNumber || metronome.bpm));

  let taps = [];
  const button = (text, onclick, label = text) => el('button', { type: 'button', ariaLabel: label, onclick }, text);
  const toggle = button('Start pulse', () => {
    if (metronome.running) metronome.stop();
    else metronome.start();
    light(-1);
    toggle.textContent = toggle.ariaLabel = metronome.running ? 'Stop pulse' : 'Start pulse';
  });
  toggle.classList.add('primary');

  const panel = el('div', { className: 'panel metronome' },
    el('h3', {}, 'Metronome'),
    el('div', { className: 'row' },
      button('−5', () => setTempo(metronome.bpm - 5), '5 slower'),
      tempo,
      button('+5', () => setTempo(metronome.bpm + 5), '5 faster'),
      button('Tap', () => {
        taps = addTap(taps, performance.now());
        const tapped = tapTempo(taps);
        if (tapped) setTempo(tapped);
      }, 'Tap the tempo'),
      toggle,
      el('div', { className: 'beats', ariaHidden: 'true' }, ...lights)),
    choices({
      legend: 'Tuned to', name: 'pulse-note', value: pulseNote,
      options: Array.from({ length: 12 }, (_, pc) => [pc, keyName(pc, 'major')]),
      onPick: (note) => {
        metronome.note = note;
        onChange({ pulseNote: note });
      },
    }));
  return { panel, metronome };
}
