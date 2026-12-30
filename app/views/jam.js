// Play anything: any key, shape or box on the neck, with the band.

import { awake } from '../awake.js';
import { openBandSettings } from '../band-box.js';
import { choices } from '../choices.js';
import { chordName } from '../chord-name.js';
import { el } from '../dom.js';
import { neckParts } from '../neck-parts.js';
import { openProgressionBox } from '../progression-box.js';
import { changePractice, loadPractice, practice } from '../practice.js';
import { save } from '../storage.js';
import { SOUNDS } from '../../tools/arranger.js';
import { metronomePanel } from '../../tools/metronome.js';
import { COMMON, PROGRESSIONS, progressionIn } from '../../tools/progressions.js';

const START_BPM = 60;
const CUSTOM = PROGRESSIONS.length; // your own comes after the others
const MINOR = PROGRESSIONS.findIndex(({ minor }) => minor);

let page;

/** The band stops when you go to another view, where there'd be no button to stop it. */
export const leave = () => page?.band.stop();

export async function render(section) {
  const settings = await loadPractice();
  page ??= jamPage(section, settings);
  page.matchLesson();
  page.band.metronome.tune(settings);
  page.draw();
}

function jamPage(section, settings) {
  let custom = settings.jamCustom ?? null;
  let index = settings.jamProgression === CUSTOM && !custom ? 0 : settings.jamProgression;
  const chosen = () => (index === CUSTOM ? custom : PROGRESSIONS[index]);
  const progression = () => progressionIn(chosen(), practice.pc);

  const title = el('h2');
  const bars = el('ol', { className: 'bars', ariaLabel: 'The band plays' });
  const parts = neckParts({
    keyChord: () => progression().key,
    following: settings.jamFollow === 1,
    onChange: draw,
    onFollow: () => {
      markHeld();
      save({ settings: { jamFollow: Number(parts.follow.following) } }).catch(console.error);
    },
  });
  const band = metronomePanel({
    id: 'jam',
    bpm: START_BPM,
    note: () => practice.pc,
    key: () => progression().key,
    backing: () => ({ sound: 'band', chords: progression().chords }),
    level: SOUNDS[settings.jamLevel],
    onLevel: (level) => save({ settings: { jamLevel: SOUNDS.indexOf(level) } }).catch(console.error),
    // Until the band moves on to a new progression, its chords may not be the ones on show.
    onChord: (playing) => {
      mark(playing?.chord === progression().chords[playing?.bar] ? playing?.bar : -1);
      parts.play(playing?.chord ?? null);
    },
    onRunning: (on) => awake.set('jam', on),
    onSettings: () => openBandSettings(band),
  });
  function mark(bar) {
    [...bars.children].forEach((each, i) => each.classList.toggle('playing', i === bar));
  }
  function markHeld() {
    const held = parts.follow.mode === 'held' ? parts.follow.shown : null;
    for (const button of bars.querySelectorAll('button')) button.ariaPressed = String(button.value === held);
  }

  const picker = choices({
    legend: 'Progression', name: 'jam-progression', value: index,
    options: [...PROGRESSIONS.map(({ name }, i) => [i, name]), [CUSTOM, 'Custom']],
    onPick: (picked) => {
      if (picked === CUSTOM && !custom) edit();
      else play(picked);
    },
  });
  const inputs = [...picker.querySelectorAll('input')];
  inputs[CUSTOM].ariaLabel = 'Custom: tap again to change it';
  inputs[CUSTOM].nextSibling.classList.add('editable');
  // The first tap plays your progression, and the next one opens it.
  inputs[CUSTOM].addEventListener('click', () => { if (index === CUSTOM) edit(); });

  let before = null; // your own pick, while a minor lesson has changed it
  /** After a minor lesson, start with a minor progression. The next major lesson brings your pick back. */
  function matchLesson() {
    const { lessonMinor } = practice;
    if (lessonMinor === null) return;
    changePractice({ lessonMinor: null });
    if (lessonMinor && !chosen().minor) {
      before = index;
      index = MINOR;
    } else if (!lessonMinor && before !== null) {
      index = before;
      before = null;
    }
    inputs[index].checked = true;
  }
  function play(picked) {
    index = picked;
    before = null;
    save({ settings: { jamProgression: index, ...(custom && { jamCustom: custom }) } }).catch(console.error);
    // Major notes clash with a minor band, so show the ones that fit.
    if (chosen().minor && practice.mode !== 'minor') changePractice({ mode: 'minor', pick: 'all' });
    draw('bar');
  }
  function edit() {
    // Until there is one to play, the last pick stays on.
    inputs[index].checked = true;
    openProgressionBox({
      progression: custom ?? COMMON[0],
      pc: practice.pc,
      onDone: (made) => {
        custom = made;
        inputs[CUSTOM].checked = true;
        play(CUSTOM);
      },
    });
  }

  let shown;
  /** Catches up with the key and progression, here and in the band. `when` is how soon the band changes: see Arranger.change. */
  function draw(when = 'now') {
    const { key, chords, numbers } = progression();
    if (shown !== `${key} ${chords}`) {
      shown = `${key} ${chords}`;
      const playing = [...bars.children].findIndex((each) => each.classList.contains('playing'));
      title.textContent = `Jam in ${key.replace('m', ' minor')}`;
      bars.classList.toggle('long', chords.length > 4);
      bars.replaceChildren(...chords.map((chord, i) => el('li', {}, el('button', {
        type: 'button',
        value: chord,
        ariaLabel: `Bar ${i + 1}: hold ${chord}`,
        onclick: () => parts.tap(chord),
      }, el('span', { className: 'chord-number' }, numbers[i]), chordName(chord)))));
      parts.release();
      // In a new key the band keeps its place. A new progression starts from the top.
      if (when === 'now') mark(playing);
      band.refresh(when);
    }
    parts.draw();
  }

  section.replaceChildren(el('div', { className: 'jam' },
    el('div', { className: 'jam-head' }, title, picker, bars), parts.neck, parts.controls, parts.tab, band.panel));
  return { band, draw, matchLesson };
}
