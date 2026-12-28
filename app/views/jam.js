// Play anything: any key, shape or box on the neck, with the band.

import { awake } from '../awake.js';
import { openBandSettings } from '../band-box.js';
import { el } from '../dom.js';
import { neckParts } from '../neck-parts.js';
import { loadPractice, practice } from '../practice.js';
import { save } from '../storage.js';
import { chordFamily, keyName } from '../../theory/keys.js';
import { SOUNDS } from '../../tools/arranger.js';
import { rockProgression } from '../../tools/band.js';
import { metronomePanel } from '../../tools/metronome.js';

const START_BPM = 60;

let page;

export const isJamming = () => page?.band.metronome.running ?? false;

export async function render(section) {
  const settings = await loadPractice();
  page ??= jamPage(section, settings);
  page.band.metronome.tune(settings);
  page.draw();
}

function jamPage(section, settings) {
  const title = el('h2');
  const bars = el('ol', { className: 'bars', ariaLabel: 'The band plays' });
  const parts = neckParts({ onChange: draw });
  const band = metronomePanel({
    id: 'jam',
    bpm: START_BPM,
    note: () => practice.pc,
    backing: () => ({ sound: 'band', chords: rockProgression(practice.pc) }),
    level: SOUNDS[settings.jamLevel],
    onLevel: (level) => save({ settings: { jamLevel: SOUNDS.indexOf(level) } }).catch(console.error),
    onChord: (playing) => mark(playing?.bar),
    onRunning: (on) => awake.set('jam', on),
    onSettings: () => openBandSettings(band),
  });
  function mark(bar) {
    [...bars.children].forEach((each, i) => each.classList.toggle('playing', i === bar));
  }

  let shownKey;
  /** Catches up with the key, here and in the band. */
  function drawKey() {
    if (shownKey === practice.pc) return;
    shownKey = practice.pc;
    const key = keyName(practice.pc, 'major');
    const playing = [...bars.children].findIndex((each) => each.classList.contains('playing'));
    title.textContent = `Jam in ${key}`;
    bars.replaceChildren(...rockProgression(practice.pc).map((chord) => el('li', {},
      el('span', { className: 'chord-number' }, String(chordFamily(key).indexOf(chord) + 1)), chord)));
    mark(playing);
    band.refresh();
  }
  function draw() {
    drawKey();
    parts.draw();
  }

  section.replaceChildren(el('div', { className: 'jam' },
    el('div', { className: 'jam-head' }, title, bars), parts.neck, parts.controls, parts.tab, band.panel));
  return { band, draw };
}
