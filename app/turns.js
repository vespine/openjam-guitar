// Only one thing plays at a time: the lesson or the jam.

let stopPlaying = null;

/** Call before making sound, with a function that stops it. Stops whatever had the turn before. */
export function takeTurn(stop) {
  if (stopPlaying !== stop) stopPlaying?.();
  stopPlaying = stop;
}
