// Decides what the band plays on each beat, and when it moves on to new chords.
// A backing is { sound, chords, countIn }. Chords last one bar each. `countIn` starts new chords with a bar of drums.

const BEATS = 4;

/** Each sound includes the ones before it, apart from the pulse. */
export const SOUNDS = ['pulse', 'drums', 'bass', 'band'];

export const quieter = (a, b) => SOUNDS[Math.min(SOUNDS.indexOf(a), SOUNDS.indexOf(b))];

/** Whether a sound plays chords, rather than only keeping time. */
export const hasChords = (sound) => sound === 'bass' || sound === 'band';

const sameChords = (a, b) => String(a.chords) === String(b.chords);

export class Arranger {
  #now;
  #from; // the beat the chords start on
  #next = null; // { backing, when }

  start(backing) {
    this.#now = backing;
    this.#next = null;
    this.#from = backing.chords && backing.countIn ? BEATS : 0;
  }

  /** `when` is 'now' (the next beat), 'bar' or 'loop': once the chords have gone all the way round. */
  change(backing, when) {
    this.#next = { backing, when };
  }

  /** What to play on a beat: { sound, chord, upcoming, bar }. `bar` counts through the chords. It and the chord are null in a bar of drums or without chords. */
  at(beat) {
    if (this.#next && this.#isTime(beat)) {
      const { backing, when } = this.#next;
      this.#next = null;
      if (when !== 'now' && !sameChords(backing, this.#now)) this.#from = beat + (backing.countIn ? BEATS : 0);
      this.#now = backing;
    }
    const { sound, chords } = this.#now;
    if (!chords) return { sound, chord: null, upcoming: null, bar: null };
    if (beat < this.#from) return { sound: quieter(sound, 'drums'), chord: null, upcoming: chords[0], bar: null };
    const bar = Math.floor((beat - this.#from) / BEATS) % chords.length;
    return { sound, chord: chords[bar], upcoming: chords[(bar + 1) % chords.length], bar };
  }

  #isTime(beat) {
    const { when } = this.#next;
    if (when === 'now') return true;
    const loop = when === 'loop' && this.#now.chords ? this.#now.chords.length * BEATS : BEATS;
    // During the bar of drums there is no loop to finish yet.
    return beat < this.#from ? beat % BEATS === 0 : (beat - this.#from) % loop === 0;
  }
}
