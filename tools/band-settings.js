// What can be changed about the band's sound. Every setting is a whole number, so it's easy to save and check.

const WAVES = ['triangle', 'square', 'sawtooth'];
const slider = (key, label, value, low = 'Quiet', high = 'Loud') => ({ key, label, value, low, high });
const wave = (key) => ({ key, label: 'Sound', value: 2, options: ['Soft', 'Hollow', 'Buzzy'] });

/** The settings, grouped as they're shown. Sliders go from 0 to 100. */
export const BAND_GROUPS = [
  { name: 'Volume', items: [
    slider('kickVolume', 'Kick', 50),
    slider('snareVolume', 'Snare', 50),
    slider('hatVolume', 'Shaker', 50),
    slider('bassVolume', 'Bass', 50),
    slider('padVolume', 'Pad', 50),
  ] },
  { name: 'Drums', items: [
    slider('kickPitch', 'Kick pitch', 50, 'Deep', 'High'),
    slider('snareTone', 'Snare tone', 50, 'Dark', 'Bright'),
  ] },
  { name: 'Bass', items: [
    wave('bassWave'),
    slider('bassTone', 'Tone', 50, 'Dark', 'Bright'),
    slider('bassLength', 'Notes', 100, 'Short', 'Long'),
  ] },
  { name: 'Pad', items: [
    wave('padWave'),
    slider('padTone', 'Tone', 50, 'Dark', 'Bright'),
    slider('padFade', 'Fade-in', 50, 'Quick', 'Slow'),
    slider('padWidth', 'Width', 50, 'Narrow', 'Wide'),
  ] },
  { name: 'Space', items: [
    slider('reverb', 'Reverb', 0, 'None', 'Lots'),
  ] },
];

const ITEMS = BAND_GROUPS.flatMap((group) => group.items);
export const BAND_DEFAULTS = Object.fromEntries(ITEMS.map(({ key, value }) => [key, value]));
/** The highest value of each setting. The lowest is always 0. */
export const BAND_HIGHEST = Object.fromEntries(ITEMS.map(({ key, options }) => [key, options ? options.length - 1 : 100]));

/** Pitch and brightness are heard as ratios, so a slider moves by the same ratio all the way along. */
const between = (low, high, value) => low * (high / low) ** (value / 100);

/** The settings in the units the sounds are made with: hertz, seconds, cents and multipliers. */
export function bandTone(s) {
  return {
    volume: {
      kick: s.kickVolume / 50, snare: s.snareVolume / 50, hat: s.hatVolume / 50, bass: s.bassVolume / 50, chord: s.padVolume / 50,
    },
    kickPitch: between(40, 84, s.kickPitch),
    snareTone: between(800, 3600, s.snareTone),
    bassWave: WAVES[s.bassWave],
    bassTone: between(160, 640, s.bassTone),
    bassLength: 0.15 + 0.85 * (s.bassLength / 100),
    padWave: WAVES[s.padWave],
    padTone: between(400, 2500, s.padTone),
    padSwell: between(0.01, 0.64, s.padFade),
    padDetune: 28 * (s.padWidth / 100) ** 2,
    reverb: 3.5 * (s.reverb / 100), // the echo itself is faint, so this makes the far end plainly heard
  };
}
