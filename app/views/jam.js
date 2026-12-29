// Play anything: any key, shape or box on the neck, with the band.

import { awake } from '../awake.js';
import { openBandSettings } from '../band-box.js';
import { choices } from '../choices.js';
import { el } from '../dom.js';
import { neckParts } from '../neck-parts.js';
import { changePractice, loadPractice, practice } from '../practice.js';
import { save } from '../storage.js';
import { SOUNDS } from '../../tools/arranger.js';
import { metronomePanel } from '../../tools/metronome.js';
import { PROGRESSIONS, progressionIn } from '../../tools/progressions.js';

const START_BPM = 60;

let page;

/** The band stops when you go to another view, where there'd be no button to stop it. */
export const leave = () => page?.band.stop();

export async function render(section) {
  const settings = await loadPractice();
  page ??= jamPage(section, settings);
  page.band.metronome.tune(settings);
  page.draw();
}

function jamPage(section, settings) {
  let index = settings.jamProgression;
  const progression = () => progressionIn(index, practice.pc);

  const title = el('h2');
  const bars = el('ol', { className: 'bars', ariaLabel: 'The band plays' });
  const parts = neckParts({ onChange: draw });
  const band = metronomePanel({
    id: 'jam',
    bpm: START_BPM,
    note: () => practice.pc,
    key: () => progression().key,
    backing: () => ({ sound: 'band', chords: progression().chords }),
    level: SOUNDS[settings.jamLevel],
    onLevel: (level) => save({ settings: { jamLevel: SOUNDS.indexOf(level) } }).catch(console.error),
    // Until the band moves on to a new progression, its chords may not be the ones on show.
    onChord: (playing) => mark(playing?.chord === progression().chords[playing?.bar] ? playing?.bar : -1),
    onRunning: (on) => awake.set('jam', on),
    onSettings: () => openBandSettings(band),
  });
  function mark(bar) {
    [...bars.children].forEach((each, i) => each.classList.toggle('playing', i === bar));
  }

  const picker = choices({
    legend: 'Progression', name: 'jam-progression', value: index,
    options: PROGRESSIONS.map(({ name }, i) => [i, name]),
    onPick: (picked) => {
      index = picked;
      save({ settings: { jamProgression: index } }).catch(console.error);
      // Major notes clash with a minor band, so show the ones that fit.
      if (PROGRESSIONS[index].minor && practice.mode !== 'minor') changePractice({ mode: 'minor', pick: 'all' });
      draw('bar');
    },
  });

  let shown;
  /** Catches up with the key and progression, here and in the band. `when` is how soon the band changes: see Arranger.change. */
  function draw(when = 'now') {
    const { key, chords, numbers } = progression();
    if (shown !== `${key} ${chords}`) {
      shown = `${key} ${chords}`;
      const playing = [...bars.children].findIndex((each) => each.classList.contains('playing'));
      title.textContent = `Jam in ${key.replace('m', ' minor')}`;
      bars.classList.toggle('long', chords.length > 4);
      bars.replaceChildren(...chords.map((chord, i) => el('li', {}, el('span', { className: 'chord-number' }, String(numbers[i])), chord)));
      // In a new key the band keeps its place. A new progression starts from the top.
      if (when === 'now') mark(playing);
      band.refresh(when);
    }
    parts.draw();
  }

  section.replaceChildren(el('div', { className: 'jam' },
    el('div', { className: 'jam-head' }, title, picker, bars), parts.neck, parts.controls, parts.tab, band.panel));
  return { band, draw };
}
