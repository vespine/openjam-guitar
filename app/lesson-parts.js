// A lesson laid out for playing: its neck, its instructions one part at a time, and its tab.

import { choices } from './choices.js';
import { el } from './dom.js';
import { Follow } from './follow.js';
import { keyVoicings, lessonNeck, lessonTab, partNeck } from './lessons.js';
import { drillSteps, minutes, pageAt, strumBeats } from './steps.js';
import { parseChord } from '../theory/keys.js';
import { centreOn, focusMark, fretboard, shapesModel, voicingModel } from '../tools/fretboard.js';
import { tabBlock } from '../tools/tab.js';

let label = 'note'; // what the dots say, kept from one chord and lesson to the next

/**
 * `unitLessons` are the lessons of its unit: the chords can come from an earlier one.
 * `following` is whether the neck follows the band's chords, and `onFollowing` gets a new choice.
 * `onBacking` runs when another page may need another backing, with how soon to change: see Arranger.change.
 */
export function lessonParts({ lesson, bpm, unitLessons, following, onFollowing, onBacking }) {
  const guide = el('div', { className: 'panel guide' });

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

  // Parts with the same neck share it. Every tab stays on the page, so its box never changes size.
  const views = new Map();
  for (const each of pages) {
    const name = JSON.stringify(each.neck ?? null);
    if (!views.has(name)) {
      const view = partNeck(lesson, each.neck, unitLessons);
      views.set(name, { ...view, voicings: keyVoicings(view.from, unitLessons), tab: el('div', { className: 'tab-page' }, ...tabOf(view)) });
    }
    each.view = views.get(name);
  }
  const tab = el('div', { className: 'panel tab-area lesson-tab' }, el('div', { className: 'tab-pages' }, ...[...views.values()].map((view) => view.tab)));

  let page; // the one on show
  let view = pages[0].view; // its neck and chords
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
    see(pageOf(page).view);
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
  let keyPick = view.pick; // the shape or box on the lesson's own neck
  let chordPick; // another shape of the chord on show, or undefined for the lesson's

  // Every view has the same six chords, played in different places.
  const chordButtons = view.voicings.map((voicing) => el('button', {
    type: 'button',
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

  /** Shows the neck and tab of a part. If they're the ones on show already, it leaves them as they are. */
  function see(next) {
    for (const { tab } of views.values()) tab.classList.toggle('away', tab !== next.tab);
    if (next === view) return;
    view = next;
    keyPick = view.pick;
    chordPick = undefined;
    drawNeck();
  }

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
      const { name } = view.voicings[i];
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
    const chord = view.voicings.find(({ name }) => name === follow.shown);
    // In a lesson about a pentatonic, a chord shows which notes to land on. "Fingers" still shows how to play it.
    const overBox = view.show !== 'chord' && label !== 'finger';
    const showChord = chord && !overBox;
    // A part about some shapes shows those of each chord. They are major shapes.
    const shapes = showChord && view.own && view.show === 'chord' && chordPick === undefined && !parseChord(chord.name).minor ? view.pick : null;
    const model = shapes ? shapesModel({ name: chord.name, shapes })
      : showChord ? voicingModel(chord, chordPick)
        : lessonNeck(view.from, { show: view.show, pick: keyPick, over: chord?.name });
    const pick = shapes ?? (showChord ? model.pick : keyPick);
    // Only a chord has fingers. Without one, show notes, but remember the choice for the next chord.
    const shown = !chord && label === 'finger' ? 'note' : label;
    const board = fretboard(model, {
      label: shown,
      pick,
      onMark: (name, fret) => {
        const picked = name === pick ? 'all' : name; // from several, a tap picks just that one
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
    chordButtons.forEach((button, i) => {
      const { taught } = view.voicings[i];
      button.ariaPressed = String(view.voicings[i] === chord);
      // Coloured like the neck: the home chord as a root, the lesson's others as chord notes.
      button.classList.toggle('home', Boolean(taught) && i === 0);
      button.classList.toggle('taught', Boolean(taught) && i > 0);
    });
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

/** The tab for a part's neck: its shapes or boxes, or else the chords of its lesson. */
function tabOf({ from, show, pick, own }) {
  return own ? [tabBlock(lessonNeck(from, { show, pick }).tab)] : [tabBlock(lessonTab(from)), ...fingerings(from)];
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
