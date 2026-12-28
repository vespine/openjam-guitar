import { awake } from '../awake.js';
import { openBandSettings } from '../band-box.js';
import { countThisWeek, dayOf } from '../dates.js';
import { el } from '../dom.js';
import { lessonParts } from '../lesson-parts.js';
import { keyVoicings, lessonPick, loadModules } from '../lessons.js';
import { openLogForm } from '../log-form.js';
import { neckParts } from '../neck-parts.js';
import { chosenSession, nextSession } from '../path.js';
import { changePractice, loadPractice, practice } from '../practice.js';
import { getSessions, save } from '../storage.js';
import { pitchClass } from '../../theory/notes.js';
import { SOUNDS } from '../../tools/arranger.js';
import { rockProgression } from '../../tools/band.js';
import { metronomePanel } from '../../tools/metronome.js';
import { timerPanel } from '../../tools/timer.js';

let page;
let chosenId = null; // a lesson picked in the Library, until it is logged

export function chooseLesson(id) {
  chosenId = id;
  location.hash = '#today';
}

export async function render(section) {
  const pickedAnother = chosenId && chosenId !== page?.lessonId;
  // Leave a session alone once it has started, but catch up with changes made on the Neck.
  if (page?.isBusy() && !pickedAnother) {
    page.refresh();
    return;
  }
  const [settings, sessions, modules] = await Promise.all([loadPractice(), getSessions(), loadModules()]);
  // The same goes for a tempo or box you've set, unless something here is out of date.
  const basis = JSON.stringify([chosenId, settings.weeklyTarget, dayOf(new Date()), sessions.map(({ id }) => id)]);
  if (page?.basis === basis) {
    page.tune(settings);
    page.refresh();
    return;
  }
  page?.stop();
  page = { ...practicePage({ section, settings, sessions, modules }), basis };
  page.refresh();
}

function practicePage({ section, settings, sessions, modules }) {
  const places = modules.flatMap((module) => module.units.flatMap((unit) => unit.lessons.map((lesson, i) => (
    { lesson, unit, text: `${module.title} · session ${i + 1} of ${unit.lessons.length}` }))));
  const lessons = places.map((place) => place.lesson);
  const chosen = lessons.find((lesson) => lesson.id === chosenId);
  const session = chosen ? chosenSession(chosen, sessions) : nextSession(lessons, sessions);
  const { lesson } = session;
  const key = pitchClass(lesson.key);

  let free = false; // showing the key and box buttons instead of the lesson
  let drillBpm = null; // the tempo you finished the drill at
  let resumePulse = false;

  const { unit } = places.find((place) => place.lesson === lesson);
  const guided = lessonParts({ ...session, voicings: keyVoicings(lesson, unit.lessons), onBacking: (when) => pulse.refresh(when) });
  const pulse = metronomePanel({
    bpm: session.bpm,
    note: () => (free ? practice.pc : key),
    onRunning: (on) => awake.set('pulse', on),
    backing: () => (free ? { sound: 'band', chords: rockProgression(practice.pc) } : guided.backing()),
    level: SOUNDS[settings.bandLevel],
    onLevel: (level) => save({ settings: { bandLevel: SOUNDS.indexOf(level) } }).catch(console.error),
    onChord: (playing) => guided.mark(playing),
    onSettings: () => openBandSettings(pulse),
  });
  pulse.metronome.tune(settings);
  const timer = timerPanel({
    onChange: (now, before, byHand) => {
      awake.set('timer', now.status === 'running');
      if (now.status === 'running' && before.status !== 'running') {
        // The pulse comes in with the session. After a pause, only if it was on before.
        if (before.status !== 'paused' || resumePulse) pulse.start();
      } else if (now.status !== 'running' && before.status === 'running') {
        resumePulse = pulse.metronome.running;
        pulse.stop();
      }
      if (before.part === 0 && now.part > 0) drillBpm = pulse.metronome.bpm;
      if (now.status === 'ready') {
        drillBpm = null;
        guided.show('intro');
      } else if (now.part !== before.part || before.status === 'ready') {
        guided.show(['drill', 'step-0', 'apply'][now.part], byHand ? 'bar' : 'loop');
      }
      if (now.status === 'done' && before.status !== 'done') log();
    },
    onTick: ({ part, elapsed }) => {
      if (part === 1) guided.follow(elapsed);
    },
  });
  const explore = neckParts('today', { onChange: () => pulse.refresh(), aside: pulse.chords });

  const log = () => openLogForm({
    session,
    bpm: drillBpm ?? pulse.metronome.bpm,
    onSaved: () => {
      stop();
      chosenId = null;
      page = null;
      render(section);
    },
  });
  function stop() {
    pulse.stop();
    timer.reset();
  }

  const swap = el('button', { type: 'button', onclick: () => { free = !free; draw(); } });
  const week = countThisWeek(sessions);
  const head = el('div', { className: 'practice-head' },
    el('p', { className: 'muted' }, session.review ? 'Review, a little faster this time' : places.find((place) => place.lesson === lesson).text),
    el('h2', {}, lesson.title),
    el('div', { className: 'row' },
      el('button', { type: 'button', onclick: log }, 'Log session'),
      swap,
      el('span', { className: 'muted' }, `${week} of ${settings.weeklyTarget} this week`)));
  const layout = el('div', { className: 'practice' });
  section.replaceChildren(layout);

  // The Neck tab starts from this lesson too.
  changePractice({ pc: key, mode: lesson.neck.show, pick: lessonPick(lesson) });

  let laidOut;
  function draw() {
    swap.textContent = free ? 'Back to lesson' : 'Free practice';
    const parts = free ? [explore.neck, explore.controls, explore.tab] : [guided.neck, guided.guide, guided.tab];
    if (laidOut !== free) {
      const hadFocus = document.activeElement === swap;
      layout.replaceChildren(head, timer.panel, ...parts, pulse.panel);
      if (hadFocus) swap.focus({ preventScroll: true });
      laidOut = free;
    }
    (free ? explore : guided).draw();
    pulse.refresh('bar');
  }

  return {
    lessonId: lesson.id,
    isBusy: () => pulse.metronome.running || timer.timer.state().status !== 'ready',
    refresh: draw,
    tune: (latest) => pulse.metronome.tune(latest),
    stop,
  };
}
