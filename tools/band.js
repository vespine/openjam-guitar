// A small band to play along with: drums, bass and chords. Openly synth sounds, made here, not imitations of real instruments.

import { chordFamily, chordNotes, keyName, parseChord } from '../theory/keys.js';
import { frequency, pitchClass } from '../theory/notes.js';
import { BAND_DEFAULTS, bandTone } from './band-settings.js';

const BEATS = 4;
const LOWEST_BASS = 40; // E2: any lower and tablet speakers lose it
const LOWEST_CHORD = 55; // G3, so the chord sits above the bass and in the guitar's middle
const ROOM_SECONDS = 1.6;
// Leaves quiet sound alone and bends the top fifth, so nothing goes past full volume with a crackle.
const ROUND_OFF = new Float32Array(1025).map((_, i) => {
  const x = i / 512 - 1;
  const over = Math.abs(x) - 0.8;
  return over <= 0 ? x : Math.sign(x) * (0.8 + 0.15 * Math.tanh(over / 0.15));
});

/** I, IV, V, I in a major key. */
export function rockProgression(pc) {
  const family = chordFamily(keyName(pc, 'major'));
  return [0, 3, 4, 0].map((i) => family[i]);
}

/** The chord playing on a beat, counted from the start: one bar each, round and round. */
export const chordAt = (chords, beat) => chords[Math.floor(beat / BEATS) % chords.length];

const atOrAbove = (lowest, pc) => lowest + ((pc - lowest) % 12 + 12) % 12;

/**
 * What the band plays on a beat: [{ kind, after, level, midi, length }].
 * `after` and `length` are in beats. `sound` is 'drums', 'bass' (with drums) or 'band' (all of it).
 */
export function bandNotes({ sound, chord, beat }) {
  const inBar = beat % BEATS;
  const strong = inBar % 2 === 0;
  const notes = [
    strong ? { kind: 'kick', after: 0, level: inBar === 0 ? 0.55 : 0.45 } : { kind: 'snare', after: 0, level: 0.2 },
    { kind: 'hat', after: 0, level: 0.05 },
    { kind: 'hat', after: 0.5, level: 0.035 },
  ];
  if (sound === 'drums') return notes;

  const root = atOrAbove(LOWEST_BASS, pitchClass(parseChord(chord).root));
  notes.push(...[
    [{ kind: 'bass', after: 0, level: 0.34, midi: root, length: 1.4 }],
    [{ kind: 'bass', after: 0.5, level: 0.24, midi: root, length: 0.45 }],
    [{ kind: 'bass', after: 0, level: 0.3, midi: root + 7, length: 0.9 }],
    [{ kind: 'bass', after: 0, level: 0.28, midi: root, length: 0.9 }],
  ][inBar]);
  if (sound === 'bass' || inBar !== 0) return notes;

  for (const note of chordNotes(chord)) {
    notes.push({ kind: 'chord', after: 0, level: 0.12, midi: atOrAbove(LOWEST_CHORD, pitchClass(note)), length: BEATS });
  }
  return notes;
}

// A square wave is louder than the others at the same height.
const waveLevel = (type) => (type === 'square' ? 0.6 : 1);

/** Plays band notes through one volume control, so everything can be stopped at once. */
export class Band {
  #audio;
  #noise;
  #room;
  #tone;
  #reverb;
  #outputs; // where each instrument's volume control leads. Built once: a reverb is a lot of work
  #channels = null; // one volume control per instrument, so sliders work at once
  #padFilter;

  constructor(audio, settings = BAND_DEFAULTS) {
    this.#audio = audio;
    this.#tone = bandTone(settings);
    const { sampleRate } = audio;
    this.#noise = this.#sound(1, sampleRate, () => Math.random() * 2 - 1);
    // Fading noise, which is roughly what the echoes of a room add up to.
    const length = ROOM_SECONDS * sampleRate;
    this.#room = this.#sound(2, length, (i) => (Math.random() * 2 - 1) * (1 - i / length) ** 3);
    this.#connect();
  }

  #sound(numberOfChannels, length, sample) {
    const buffer = new AudioBuffer({ numberOfChannels, length, sampleRate: this.#audio.sampleRate });
    for (let c = 0; c < numberOfChannels; c++) buffer.copyToChannel(new Float32Array(length).map((_, i) => sample(i)), c);
    return buffer;
  }

  /** Changes the sound, even while it's playing. */
  tune(settings) {
    this.#tone = bandTone(settings);
    const now = this.#audio.currentTime;
    const glide = (param, value) => param.setTargetAtTime(value, now, 0.03);
    for (const [kind, channel] of Object.entries(this.#channels ?? {})) glide(channel.gain, this.#tone.volume[kind]);
    glide(this.#padFilter.frequency, this.#tone.padTone);
    glide(this.#reverb.gain, this.#tone.reverb);
  }

  #connect() {
    const audio = this.#audio;
    // Evens out the moments when everything lands together, then rounds off anything still too loud.
    const limit = new DynamicsCompressorNode(audio, { threshold: -12, ratio: 6, attack: 0.004, release: 0.15 });
    limit.connect(new WaveShaperNode(audio, { curve: ROUND_OFF })).connect(audio.destination);

    this.#padFilter = new BiquadFilterNode(audio, { type: 'lowpass', frequency: this.#tone.padTone });
    this.#padFilter.connect(limit);

    // Only the snare and pad: reverb on low notes turns to mud.
    this.#reverb = new GainNode(audio, { gain: this.#tone.reverb });
    this.#padFilter.connect(this.#reverb);
    this.#reverb.connect(new ConvolverNode(audio, { buffer: this.#room })).connect(limit);
    this.#outputs = { kick: [limit], snare: [limit, this.#reverb], hat: [limit], bass: [limit], chord: [this.#padFilter] };
  }

  play(notes, time, beatLength) {
    this.#channels ??= Object.fromEntries(Object.entries(this.#outputs).map(([kind, outputs]) => {
      const channel = new GainNode(this.#audio, { gain: this.#tone.volume[kind] });
      for (const output of outputs) channel.connect(output);
      return [kind, channel];
    }));
    for (const { kind, after, level, midi, length } of notes) {
      // A note that starts in the past misses its swell and clicks, so a late one starts now instead.
      this[kind](Math.max(time + after * beatLength, this.#audio.currentTime + 0.005), level, midi, length * beatLength);
    }
  }

  /** Fades out whatever is ringing, and drops anything not played yet. */
  stop() {
    const stopped = Object.values(this.#channels ?? {});
    this.#channels = null;
    for (const { gain } of stopped) gain.setTargetAtTime(0, this.#audio.currentTime, 0.03);
    setTimeout(() => stopped.forEach((channel) => channel.disconnect()), 500);
  }

  // Every sound swells in over a few milliseconds. Starting at full volume makes a click.
  #shape(kind, source, { time, swell, level, fade, length }, filter) {
    const volume = new GainNode(this.#audio, { gain: 0 });
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(level, time + swell);
    volume.gain.setTargetAtTime(0, time + swell, fade);
    volume.gain.setTargetAtTime(0, time + Math.max(swell, length), 0.03);
    (filter ? source.connect(filter) : source).connect(volume).connect(this.#channels[kind]);
    source.start(time);
    source.stop(time + length + 0.25);
  }

  kick(time, level) {
    const { kickPitch } = this.#tone;
    const drum = new OscillatorNode(this.#audio, { type: 'sine' });
    drum.frequency.setValueAtTime(kickPitch * 2.24, time);
    drum.frequency.exponentialRampToValueAtTime(kickPitch, time + 0.09);
    this.#shape('kick', drum, { time, swell: 0.006, level, fade: 0.09, length: 0.35 });
  }

  /** More of a brush than a stick. */
  snare(time, level) {
    this.#hiss('snare', time, level, { type: 'bandpass', frequency: this.#tone.snareTone, Q: 0.6 }, 0.06);
  }

  /** A soft shaker. */
  hat(time, level) {
    this.#hiss('hat', time, level, { type: 'highpass', frequency: 6500 }, 0.03);
  }

  #hiss(kind, time, level, filter, fade) {
    const noise = new AudioBufferSourceNode(this.#audio, { buffer: this.#noise, loop: true });
    this.#shape(kind, noise, { time, swell: 0.012, level, fade, length: 0.3 }, new BiquadFilterNode(this.#audio, filter));
  }

  /** A round synth bass: bright for a moment, then mellow. The overtones help small speakers suggest a low note. */
  bass(time, level, midi, length) {
    const { bassWave: type, bassTone, bassLength } = this.#tone;
    const voice = new OscillatorNode(this.#audio, { type, frequency: frequency(midi) });
    const filter = new BiquadFilterNode(this.#audio, { type: 'lowpass', Q: 0.7 });
    filter.frequency.setValueAtTime(bassTone * 2.8, time);
    filter.frequency.setTargetAtTime(bassTone, time, 0.12);
    this.#shape('bass', voice, { time, swell: 0.012, level: level * waveLevel(type), fade: 0.8, length: length * bassLength }, filter);
  }

  /** A warm synth pad: two voices slightly apart, held for the whole bar. */
  chord(time, level, midi, length) {
    const { padWave: type, padDetune, padSwell } = this.#tone;
    for (const detune of [-padDetune, padDetune]) {
      const voice = new OscillatorNode(this.#audio, { type, frequency: frequency(midi), detune });
      const swell = Math.min(padSwell, length / 2);
      this.#shape('chord', voice, { time, swell, level: (level * waveLevel(type)) / 2, fade: 4, length });
    }
  }
}
