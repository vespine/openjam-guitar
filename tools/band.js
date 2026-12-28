// A small band to play along with: drums, bass and chords. Openly synth sounds, made here, not imitations of real instruments.

import { chordFamily, chordNotes, keyName, parseChord } from '../theory/keys.js';
import { frequency, pitchClass } from '../theory/notes.js';

const BEATS = 4;
const LOWEST_BASS = 40; // E2: any lower and tablet speakers lose it
const LOWEST_CHORD = 55; // G3, so the chord sits above the bass and in the guitar's middle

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

/** Plays band notes through one volume control, so everything can be stopped at once. */
export class Band {
  #audio;
  #out;
  #noise;

  constructor(audio) {
    this.#audio = audio;
    const samples = new Float32Array(audio.sampleRate).map(() => Math.random() * 2 - 1);
    this.#noise = new AudioBuffer({ length: samples.length, sampleRate: audio.sampleRate });
    this.#noise.copyToChannel(samples, 0);
  }

  play(notes, time, beatLength) {
    if (!this.#out) {
      // Evens out the moments when everything lands together.
      const limit = new DynamicsCompressorNode(this.#audio, { threshold: -12, ratio: 6, attack: 0.004, release: 0.15 });
      this.#out = new GainNode(this.#audio);
      this.#out.connect(limit).connect(this.#audio.destination);
    }
    for (const { kind, after, level, midi, length } of notes) {
      this[kind](time + after * beatLength, level, midi, length * beatLength);
    }
  }

  /** Fades out whatever is ringing, and drops anything not played yet. */
  stop() {
    this.#out?.gain.setTargetAtTime(0, this.#audio.currentTime, 0.03);
    this.#out = null;
  }

  // Every sound swells in over a few milliseconds. Starting at full volume makes a click.
  #shape(source, { time, swell, level, fade, length }, filter) {
    const volume = new GainNode(this.#audio, { gain: 0 });
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(level, time + swell);
    volume.gain.setTargetAtTime(0, time + swell, fade);
    volume.gain.setTargetAtTime(0, time + Math.max(swell, length), 0.03);
    (filter ? source.connect(filter) : source).connect(volume).connect(this.#out);
    source.start(time);
    source.stop(time + length + 0.25);
  }

  kick(time, level) {
    const drum = new OscillatorNode(this.#audio, { type: 'sine' });
    drum.frequency.setValueAtTime(130, time);
    drum.frequency.exponentialRampToValueAtTime(58, time + 0.09);
    this.#shape(drum, { time, swell: 0.006, level, fade: 0.09, length: 0.35 });
  }

  /** More of a brush than a stick. */
  snare(time, level) {
    this.#hiss(time, level, { type: 'bandpass', frequency: 1700, Q: 0.6 }, 0.012, 0.06);
  }

  /** A soft shaker. */
  hat(time, level) {
    this.#hiss(time, level, { type: 'highpass', frequency: 6500 }, 0.012, 0.03);
  }

  #hiss(time, level, filter, swell, fade) {
    const noise = new AudioBufferSourceNode(this.#audio, { buffer: this.#noise, loop: true });
    this.#shape(noise, { time, swell, level, fade, length: 0.3 }, new BiquadFilterNode(this.#audio, filter));
  }

  /** A round synth bass: bright for a moment, then mellow. The overtones help small speakers suggest a low note. */
  bass(time, level, midi, length) {
    const voice = new OscillatorNode(this.#audio, { type: 'sawtooth', frequency: frequency(midi) });
    const filter = new BiquadFilterNode(this.#audio, { type: 'lowpass', frequency: 900, Q: 0.7 });
    filter.frequency.setValueAtTime(900, time);
    filter.frequency.setTargetAtTime(320, time, 0.12);
    this.#shape(voice, { time, swell: 0.012, level, fade: 0.8, length }, filter);
  }

  /** A warm synth pad: two voices slightly apart, held for the whole bar. */
  chord(time, level, midi, length) {
    for (const detune of [-7, 7]) {
      const voice = new OscillatorNode(this.#audio, { type: 'sawtooth', frequency: frequency(midi), detune });
      this.#shape(voice, { time, swell: 0.08, level: level / 2, fade: 4, length }, new BiquadFilterNode(this.#audio, { type: 'lowpass', frequency: 1000 }));
    }
  }
}
