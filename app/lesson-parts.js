// A lesson laid out for playing: its neck, its instructions one part at a time, and its tab.

import { choices } from './choices.js';
import { el } from './dom.js';
import { Follow } from './follow.js';
import { lessonNeck, lessonPick, lessonTab } from './lessons.js';
import { drillSteps, minutes, pageAt, strumBeats } from './steps.js';
import { centreOn, focusMark, fretboard, voicingModel } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

let label = 'note'; // what the dots say, kept from one chord and lesson to the next

/**
 * `voicings` are the key's six chords, for the buttons above the neck.
 * `following` is whether the neck follows the band's chords, and `onFollowing` gets a new choice.
 * `onBacking` runs when another page may need another backing, with how soon to change: see Arranger.change.
 */
export function lessonParts({ lesson, bpm, voicings, following, onFollowing, onBacking }) {
  const guide = el('div', { className: 'panel guide' });
  const tab = el('div', { className: 'panel tab-area lesson-tab' }, tabBlock(lessonTab(lesson)), ...fingerings(lesson));

  const drill = drillSteps(lesson);
  const stepNote = (steps, i) => `Step ${i + 1} of ${steps.length} · about ${minutes(steps[i].seconds)}`;
  // Every page of the instructions. `name` says which part a bare number belongs to.
  const pages = [
    { id: 'intro', label: 'Intro', text: lesson.intro },
    ...drill.map((step, i) => ({
      ...step,
      id: `drill-${i}`,
      label: drill.length === 1 ? 'Drill' : i ? String(i + 1) : 'Drill 1',
      name: drill.length === 1 ? 'Drill' : `Drill ${i + 1}`,
      note: [...(drill.length === 1 ? [] : [stepNote(drill, i)]), ...(i ? [] : [`Play it at ${bpm} BPM.`])].join(' · '),
    })),
    ...lesson.steps.map((step, i) => ({
      ...step, id: `step-${i}`, label: i ? String(i + 1) : 'Focus 1', name: `Focus ${i + 1}`, note: stepNote(lesson.steps, i),
    })),
    { ...lesson.apply, id: 'apply', label: 'Apply', note: `Done when: ${lesson.done}` },
  ];

  let page; // the one on show
  let onTimer = true; // steps move on with the timer, until you pick one yourself

  const pageOf = (id) => pages.find((each) => each.id === id);
  /** What the band plays on this page. The session starts from the intro, so there it's the drill's. */
  const backing = () => ({ sound: 'pulse', ...pageOf(page === 'intro' ? 'drill-0' : page).band, countIn: true });

  /** Shows one page of the instructions: 'intro', 'drill-0'..., 'step-0'... or 'apply'. */
  function show(id) {
    onTimer = true;
    draw(id);
    onBacking('bar');
  }

  /** Shows the page for a moment in the session. */
  const goTo = (moment) => show(pageAt(lesson, moment));

  /** Moves on to the next step when it's time, unless you've picked one yourself. */
  function followTimer(moment) {
    if (onTimer && pageAt(lesson, moment) !== page) goTo(moment);
  }

  function draw(id) {
    page = id;
    const { text, note, strum } = pageOf(page);
    const buttons = choices({
      legend: 'Part of the lesson', name: 'guide', value: page,
      options: pages.map(({ id, label }) => [id, label]),
      onPick: (picked) => {
        onTimer = false;
        draw(picked);
        onBacking('bar');
        guide.querySelector('input:checked').focus({ preventScroll: true });
      },
    });
    buttons.querySelectorAll('input').forEach((input, i) => { input.ariaLabel = pages[i].name ?? pages[i].label; });
    guide.replaceChildren(
      buttons,
      el('p', { className: 'guide-text' }, text),
      el('div', { className: 'strum-note' }, ...(strum ? [strumRow(strum)] : []), ...(note ? [el('p', { className: 'muted' }, note)] : [])));
  }

  const follow = new Follow(following);
  let keyPick = lessonPick(lesson); // the shape or box on the lesson's own neck
  let chordPick; // another shape of the chord on show, or undefined for the lesson's

  const chordButtons = voicings.map((voicing, i) => el('button', {
    type: 'button',
    // Coloured like the neck: the home chord as a root, the lesson's others as chord notes.
    className: !voicing.taught ? '' : i === 0 ? 'home' : 'taught',
    onclick: () => update(() => follow.tap(voicing.name)),
  }, el('span', { className: 'chord-number' }, String(voicing.number)), voicing.name));
  const modeButtons = Object.entries({ follow: 'Follow', key: `Key of ${lesson.key}` }).map(([mode, text]) => el('button', {
    type: 'button',
    value: mode,
    onclick: () => {
      update(() => follow.choose(mode));
      onFollowing(follow.following);
    },
  }, text));
  const labels = choices({
    legend: 'Label dots with', name: 'lesson-labels', value: label,
    options: [['finger', 'Fingers'], ['note', 'Notes'], ['interval', 'Intervals']],
    onPick: (value) => { label = value; drawNeck(); },
  });
  const title = el('h3');
  const boardArea = el('div');
  const neck = el('div', { className: 'neck-area' },
    el('div', { className: 'neck-head' }, title, labels,
      el('div', { className: 'chord-bar' },
        el('div', { className: 'row neck-modes', role: 'group', ariaLabel: 'While the band plays, show' }, ...modeButtons),
        el('div', { className: 'row chord-buttons', role: 'group', ariaLabel: 'Hold a chord' }, ...chordButtons))),
    boardArea);

  /** Changes what the neck follows. Another chord starts in the lesson's shape. */
  function update(change) {
    const before = follow.shown;
    change();
    if (follow.shown !== before || follow.mode !== 'held') chordPick = undefined;
    drawNeck();
  }

  /** Marks the chord the band is on and the one after it, or neither, and moves the neck if it's following. */
  function mark(playing) {
    chordButtons.forEach((button, i) => {
      const { name } = voicings[i];
      button.classList.toggle('playing', name === playing?.chord);
      button.classList.toggle('upcoming', name === playing?.upcoming && name !== playing.chord);
    });
    // While the band counts in, get ready for the first chord.
    const before = follow.shown;
    follow.play(playing?.chord ?? playing?.upcoming ?? null);
    if (follow.shown !== before) {
      chordPick = undefined;
      drawNeck();
    }
  }

  function drawNeck() {
    const chord = voicings.find(({ name }) => name === follow.shown);
    // In a lesson about a pentatonic, a chord shows which notes to land on. "Fingers" still shows how to play it.
    const overBox = lesson.neck.show !== 'chord' && label !== 'finger';
    const showChord = chord && !overBox;
    const model = showChord ? voicingModel(chord, chordPick) : lessonNeck(lesson, { pick: keyPick, over: chord?.name });
    const pick = showChord ? model.pick : keyPick;
    // Only a chord has fingers. Without one, show notes, but remember the choice for the next chord.
    const shown = !chord && label === 'finger' ? 'note' : label;
    const board = fretboard(model, {
      label: shown,
      pick,
      onMark: (name, fret) => {
        const picked = name === pick ? 'all' : name;
        if (showChord) {
          // Hold still while you look at another shape.
          follow.hold();
          chordPick = picked;
        } else {
          keyPick = picked;
        }
        drawNeck();
        focusMark(boardArea, fret);
      },
    });
    title.textContent = model.title;
    chordButtons.forEach((button, i) => { button.ariaPressed = String(voicings[i] === chord); });
    for (const button of modeButtons) button.ariaPressed = String(button.value === follow.mode);
    for (const input of labels.querySelectorAll('input')) {
      input.checked = input.value === shown;
      input.disabled = input.value === 'finger' && !chord;
    }
    boardArea.replaceChildren(board);
    centreOn(board, model.windows);
  }

  draw('intro');
  return { neck, guide, tab, show, goTo, follow: followTimer, backing, mark, draw: drawNeck };
}

/** One bar of a strumming pattern: arrows over the count. */
export function strumRow(strum) {
  const beats = strumBeats(strum);
  const words = { thick: 'down on the thick strings', thin: 'down on the thin strings' };
  const spoken = beats.filter(([, way]) => way).map(([count, way]) => `${count} ${words[way] ?? way}`).join(', ');
  return el('div', { className: 'strum', role: 'img', ariaLabel: `Strum: ${spoken}` },
    ...beats.map(([count, way]) => el('span', { className: way ?? 'rest' },
      el('span', { className: 'arrow' }), count === 'and' ? '&' : count)));
}

export function fingerings({ chords }) {
  if (!chords) return [];
  const row = (name, fingers) => el('div', {}, el('strong', {}, name), ` ${[...fingers].join(' ')}`);
  return [el('div', { className: 'fingerings' },
    el('button', { type: 'button', ariaLabel: 'Fingers: what the numbers mean', onclick: openFingerKey }, 'Fingers', el('span', { className: 'muted' }, '?')),
    ...chords.flatMap(({ name, fingers, altFingers }) => [row(name, fingers), ...(altFingers ? [row(`${name} (alt)`, altFingers)] : [])]))];
}

function openFingerKey() {
  const meanings = [['1', 'Index finger'], ['2', 'Middle finger'], ['3', 'Ring finger'], ['4', 'Little finger'], ['0', 'Open string'], ['x', "Don't play this string"]];
  const dialog = el('dialog', { ariaLabel: 'Finger numbers' },
    el('form', { method: 'dialog' },
      el('h2', {}, 'Finger numbers'),
      el('p', {}, 'Read each chord from the low E string to the high e.'),
      el('dl', { className: 'finger-key' }, ...meanings.flatMap(([number, meaning]) => [el('dt', {}, number), el('dd', {}, meaning)])),
      el('div', { className: 'row' }, el('button', { type: 'submit', className: 'primary' }, 'Close'))));
  // A tap outside the box closes it too.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
