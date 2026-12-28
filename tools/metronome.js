// A metronome that plays a soft pulse tuned to the key instead of a click.

import { choices } from '../app/choices.js';
import { el } from '../app/dom.js';
import { keyName } from '../theory/keys.js';
import { frequency } from '../theory/notes.js';
import { Band, bandNotes, chordAt, rockProgression } from './band.js';
import { openAudio, pulse, soundDelay } from './sound.js';

const BEATS = 4;
const MIDDLE_C = 60;
const AHEAD = 0.35; // seconds of beats handed to the audio clock at a time, so a busy moment on screen can't make one late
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
  #band;
  #bandSettings;
  #queue = []; // beats handed over but not heard yet
  missed = 0; // beats skipped because the app was too busy

  /** `sound` is a function: 'pulse', or a sound from band.js playing I, IV, V, I in the key. */
  constructor({ bpm, note, sound = () => 'pulse', onBeat }) {
    this.bpm = bpm;
    this.note = note;
    this.sound = sound;
    this.#onBeat = onBeat;
  }

  get running() {
    return this.#timer !== null;
  }

  start() {
    const audio = openAudio();
    this.#prepare(audio);
    this.#next = { time: audio.currentTime + 0.15, beat: 0 };
    this.missed = 0;
    this.#timer = setInterval(() => this.#play(audio), CHECK_EVERY);
    this.#play(audio);
  }

  // Making the band takes a moment, so do it before working out when its first beat is due.
  #prepare(audio) {
    if (this.sound() !== 'pulse') this.#band ??= new Band(audio, this.#bandSettings);
  }

  stop() {
    clearInterval(this.#timer);
    this.#timer = null;
    this.hush();
    this.#queue.forEach(({ timer }) => clearTimeout(timer));
    this.#queue = [];
  }

  /** Changes how the band sounds: see band-settings.js. */
  tune(settings) {
    this.#bandSettings = settings;
    this.#band?.tune(settings);
  }

  /** Cuts off any band notes still ringing. */
  hush() {
    if (this.running) this.#prepare(openAudio());
    this.#band?.stop();
    // Beats already handed over went with them, so play those again with the new sound.
    const first = this.#queue.findIndex(({ time, sound }) => time > openAudio().currentTime + 0.02 && sound !== 'pulse');
    if (first < 0) return;
    const { time, beat } = this.#queue[first];
    this.#next = { time, beat };
    this.#queue.splice(first).forEach(({ timer }) => clearTimeout(timer));
  }

  #play(audio) {
    const { beats, next } = takeBeats(this.#next, { now: audio.currentTime, ahead: AHEAD, bpm: this.bpm });
    this.missed += next.beat - this.#next.beat - beats.length;
    this.#next = next;
    this.#queue = this.#queue.filter(({ time }) => time > audio.currentTime);
    for (const { time, beat } of beats) {
      const sound = this.sound();
      if (sound === 'pulse') {
        pulse(audio, time, frequency(pulseMidi(this.note(), beat)));
      } else {
        this.#prepare(audio);
        const chord = chordAt(rockProgression(this.note()), beat);
        this.#band.play(bandNotes({ sound, chord, beat }), time, 60 / this.bpm);
      }
      const timer = setTimeout(() => this.#onBeat(beat), (time - audio.currentTime + soundDelay()) * 1000);
      this.#queue.push({ time, beat, sound, timer });
    }
  }
}

const SOUNDS = [['pulse', 'Pulse'], ['drums', 'Drums'], ['bass', 'Bass'], ['band', 'Band']];

/**
 * The metronome with its controls, and `chords`: the band's chord now and next, to show by the neck. `note` is a function, so the pulse follows the key as it changes.
 * `onSettings` runs when the cog is tapped. `canPlayBand` says whether to offer the band as well as the pulse.
 */
export function metronomePanel({ bpm, note, onRunning, onSettings, canPlayBand = () => false }) {
  const lights = Array.from({ length: BEATS }, () => el('span', { className: 'beat' }));
  const light = (beat) => lights.forEach((dot, i) => dot.classList.toggle('on', i === beat));
  let picked = 'pulse';
  const sound = () => (canPlayBand() ? picked : 'pulse');
  const chordNow = el('strong');
  const chordNext = el('span', { className: 'muted' });
  const chords = el('div', { className: 'chords' }, chordNow, chordNext);
  function showChord(beat) {
    const progression = rockProgression(note());
    chordNow.textContent = chordAt(progression, beat);
    chordNext.textContent = `then ${chordAt(progression, beat + BEATS)}`;
  }
  const metronome = new Metronome({ bpm, note, sound, onBeat: (beat) => { light(beat % BEATS); showChord(beat); } });

  const tempo = el('input', { type: 'number', className: 'tempo', inputMode: 'numeric', min: 30, max: 260, value: bpm, ariaLabel: 'Beats per minute' });
  const setTempo = (value) => {
    metronome.bpm = clampBpm(value);
    tempo.value = metronome.bpm;
  };
  tempo.addEventListener('change', () => setTempo(tempo.valueAsNumber || metronome.bpm));

  let taps = [];
  const button = (text, onclick, label = text) => el('button', { type: 'button', ariaLabel: label, onclick }, text);
  const toggle = button('', () => (metronome.running ? stop() : start()));
  toggle.classList.add('primary', 'toggle');
  function start() {
    if (!metronome.running) metronome.start();
    changed();
  }
  function stop() {
    metronome.stop();
    changed();
  }
  function changed() {
    light(-1);
    refresh();
    onRunning(metronome.running);
  }
  const soundRow = el('div');
  const cog = button('', onSettings, 'Band settings');
  cog.classList.add('cog');
  function refresh() {
    const name = { pulse: 'pulse', drums: 'drums' }[sound()] ?? 'band';
    toggle.textContent = toggle.ariaLabel = `${metronome.running ? 'Stop' : 'Start'} ${keyName(note(), 'major')} ${name}`;
    chords.hidden = name !== 'band';
    if (!metronome.running) showChord(0);
    if (soundRow.hidden === canPlayBand()) metronome.hush();
    soundRow.hidden = cog.hidden = !canPlayBand();
  }
  const drawSounds = () => soundRow.replaceChildren(choices({
    legend: 'Play along with', name: 'sound', value: picked, options: SOUNDS,
    onPick: (value) => { picked = value; metronome.hush(); refresh(); },
  }));
  function playBand() {
    picked = 'band';
    drawSounds();
    refresh();
  }
  drawSounds();
  refresh();

  const panel = el('div', { className: 'panel metronome', role: 'group', ariaLabel: 'Metronome' },
    el('div', { className: 'beats', ariaHidden: 'true' }, ...lights),
    soundRow,
    cog,
    el('div', { className: 'row' },
      button('−5', () => setTempo(metronome.bpm - 5), '5 slower'),
      tempo,
      button('+5', () => setTempo(metronome.bpm + 5), '5 faster')),
    el('div', { className: 'row' },
      button('Tap', () => {
        taps = addTap(taps, performance.now());
        const tapped = tapTempo(taps);
        if (tapped) setTempo(tapped);
      }, 'Tap the tempo'),
      toggle));
  return { panel, chords, metronome, start, stop, refresh, playBand, sound };
}
