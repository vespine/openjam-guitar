// Keeps the screen on while something is running.

export class KeepAwake {
  #request;
  #reasons = new Set();
  #lock = null;
  #busy = false;

  constructor(request) {
    this.#request = request;
  }

  set(reason, on) {
    if (on) this.#reasons.add(reason);
    else this.#reasons.delete(reason);
    this.update();
  }

  /** Call when the app comes back into view: browsers drop the lock when it is hidden. */
  async update() {
    if (this.#busy) return;
    this.#busy = true;
    try {
      const held = () => this.#lock !== null && !this.#lock.released;
      while (this.#reasons.size > 0 !== held()) {
        if (held()) await this.#lock.release();
        else this.#lock = await this.#request();
      }
    } catch {
      // Refused, for example on low battery. The screen then turns off as usual.
    } finally {
      this.#busy = false;
    }
  }
}

export const awake = new KeepAwake(() => navigator.wakeLock.request('screen'));

globalThis.document?.addEventListener('visibilitychange', () => {
  if (!document.hidden) awake.update();
});
