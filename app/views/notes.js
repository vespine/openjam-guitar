// The notes on each string, or a scale along it, to look up or play.

import { awake } from '../awake.js';
import { openBandSettings } from '../band-box.js';
import { choices } from '../choices.js';
import { el } from '../dom.js';
import { dotKey } from '../neck-parts.js';
import { changePractice, loadPractice, practice } from '../practice.js';
import { save } from '../storage.js';
import { SOUNDS } from '../../tools/arranger.js';
import { NOTES_SHOWN, fretboard, pickString, stringsModel } from '../../tools/fretboard.js';
import { metronomePanel } from '../../tools/metronome.js';
import { tabBlock } from '../../tools/tab.js';
import { keyName } from '../../theory/keys.js';
import { STRINGS, noteOf, pitchAt } from '../../theory/notes.js';

const START_BPM = 60;
const STEPS = Array.from({ length: 12 }, (_, pc) => pc);
const DOTS = {
  plain: { chord: 'Plain note' },
  all: { chord: 'Plain note', extra: 'Sharp' },
  key: { root: 'Home note', chord: 'Scale note' },
};
const SHOWS = Object.keys(NOTES_SHOWN);

let page;

export const leave = () => page?.player.stop();

export async function render(section) {
  const settings = await loadPractice();
  page ??= notesPage(section, settings);
  page.player.metronome.tune(settings);
  page.draw();
}

function notesPage(section, settings) {
  let strings = STRINGS.flatMap((_, string) => (settings.notesStrings & (1 << string) ? [string] : []));
  let show = SHOWS[settings.notesShow];
  const keep = (changes) => save({ settings: changes }).catch(console.error);

  const inKey = () => show === 'key';
  const key = () => keyName(practice.pc, practice.minor ? 'minor' : 'major') + (practice.minor ? 'm' : '');
  // Without a key, the pulse is tuned to the lowest string on show, and there's no chord for the band to play.
  const home = () => (inKey() ? practice.pc : pitchAt(strings[0], 0));
  const player = metronomePanel({
    id: 'notes',
    bpm: START_BPM,
    note: home,
    key: () => (inKey() ? key() : noteOf(home())),
    backing: () => (inKey() ? { sound: 'band', chords: [key()] } : { sound: 'drums' }),
    level: SOUNDS[settings.notesLevel],
    onLevel: (level) => keep({ notesLevel: SOUNDS.indexOf(level) }),
    onChord: () => {},
    onRunning: (on) => awake.set('notes', on),
    onSettings: () => openBandSettings(player),
  });

  const pickButton = (value, ariaLabel, ...text) => el('button', {
    type: 'button',
    ariaLabel,
    onclick: () => {
      strings = pickString(strings, value);
      keep({ notesStrings: strings.reduce((bits, string) => bits | (1 << string), 0) });
      draw();
    },
  }, ...text);
  const stringButtons = STRINGS.map((name, string) => pickButton(string, `String ${6 - string}, ${name}`,
    el('span', { className: 'chord-number' }, String(6 - string)), name));
  const allButton = pickButton('all', 'All strings', 'All');

  const title = el('h3');
  const boardArea = el('div');
  const controls = el('div', { className: 'panel controls' });
  const tab = el('div', { className: 'panel tab-area' });

  function change(name, to, changes) {
    show = to;
    keep({ notesShow: SHOWS.indexOf(show) });
    changePractice(changes);
    draw();
    controls.querySelector(`[name="notes-${name}"]:checked`).focus({ preventScroll: true });
  }

  function draw() {
    const model = stringsModel({ strings, show, pc: practice.pc, minor: practice.minor });
    stringButtons.forEach((button, string) => { button.ariaPressed = String(strings.includes(string)); });
    allButton.ariaPressed = String(strings.length === STRINGS.length);
    title.textContent = model.title;
    boardArea.replaceChildren(fretboard(model));
    controls.replaceChildren(
      choices({
        legend: 'Show', name: 'notes-show', value: show,
        options: SHOWS.map((value) => [value, NOTES_SHOWN[value]]),
        onPick: (value) => change('show', value, {}),
      }),
      // Always there, so nothing moves. Picking one shows that key.
      choices({
        legend: 'Key', name: 'notes-key', value: inKey() ? practice.pc : null,
        options: STEPS.map((pc) => [pc, keyName(pc, inKey() && practice.minor ? 'minor' : 'major')]),
        onPick: (pc) => change('key', 'key', { pc }),
      }),
      choices({
        legend: 'Major or minor', name: 'notes-scale', value: inKey() ? practice.minor : null,
        options: [[false, 'Major'], [true, 'Minor']],
        onPick: (minor) => change('scale', 'key', { minor }),
      }));
    tab.replaceChildren(
      el('div', { className: 'tab-head' }, el('h3', {}, 'Tab'), dotKey(DOTS[show])),
      ...(model.tab
        ? [tabBlock(model.tab), el('p', { className: 'muted' }, 'Play up to fret 12, then back down.')]
        : [el('p', { className: 'muted' }, 'Pick one string to see its tab.')]));
    player.refresh();
  }

  section.replaceChildren(el('div', { className: 'jam notes' },
    el('div', { className: 'jam-head' }, el('h2', {}, 'Notes'),
      el('div', { className: 'string-buttons', role: 'group', ariaLabel: 'Strings to show' }, ...stringButtons, allButton)),
    el('div', { className: 'neck-area' }, el('div', { className: 'neck-head' }, title), boardArea),
    controls, tab, player.panel));
  return { player, draw };
}
