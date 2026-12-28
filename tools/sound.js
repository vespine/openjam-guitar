// The app's one sound: a soft, tuned pulse. No clicks.

const SWELL = 0.02; // seconds to reach full volume; quicker than this starts to sound like a tick
const FADE = 0.07; // how fast it dies away; higher rings for longer
const LENGTH = 0.5;

const MARGIN = 0.1; // seconds

let context;

/** Browsers only allow sound after a tap, so call this from a tap or click. */
export function openAudio() {
  // Asks for a bigger safety margin than usual. The quickest setting leaves gaps in the sound on a busy tablet.
  context ??= new AudioContext({ latencyHint: MARGIN });
  if (context.state !== 'running') context.resume().catch(() => {});
  return context;
}

/** How often the device ran out of sound to play, which is heard as a click. Null if the browser can't say. */
export const soundGaps = () => context?.playbackStats?.underrunEvents ?? null;

/** Seconds between the audio clock and what you hear. */
export const soundDelay = () => context?.outputLatency || context?.baseLatency || 0;

export function pulse(audio, time, hertz, level = 0.5) {
  const tone = new OscillatorNode(audio, { type: 'sine', frequency: hertz });
  const volume = new GainNode(audio, { gain: 0 });
  volume.gain.setValueAtTime(0, time);
  volume.gain.linearRampToValueAtTime(level, time + SWELL);
  volume.gain.setTargetAtTime(0, time + SWELL, FADE);
  tone.connect(volume).connect(audio.destination);
  tone.start(time);
  tone.stop(time + LENGTH);
}
