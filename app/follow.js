// Which chord a lesson's neck shows while the band plays.

export class Follow {
  #playing = null;
  #held = null;

  /** `following` is what to do when no chord is held: follow the band, or stay on the key. */
  constructor(following) {
    this.following = following;
  }

  /** 'held' on a chord, or else 'follow' or 'key'. */
  get mode() {
    return this.#held ? 'held' : this.following ? 'follow' : 'key';
  }

  /** The name of the chord to show, or null for the lesson's own neck. */
  get shown() {
    return this.#held ?? (this.following ? this.#playing : null);
  }

  /** The band is on this chord, or on none. */
  play(name) {
    this.#playing = name;
  }

  /** Holds a chord. If it's the one held already, lets go of it. */
  tap(name) {
    this.#held = this.#held === name ? null : name;
  }

  /** Stays on the chord on show, if there is one. */
  hold() {
    this.#held = this.shown;
  }

  /** 'follow' or 'key'. */
  choose(mode) {
    this.#held = null;
    this.following = mode === 'follow';
  }
}
