// The app's one sound: a soft, tuned pulse. No clicks.

const SWELL = 0.02; // seconds to reach full volume; quicker than this starts to sound like a tick
const FADE = 0.07; // how fast it dies away; higher rings for longer
const LENGTH = 0.5;

let context;

/** Browsers only allow sound after a tap, so call this from a tap or click. */
export function openAudio() {
  context ??= new AudioContext();
  if (context.state !== 'running') context.resume().catch(() => {});
  return context;
}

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
