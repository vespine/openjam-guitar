import { awake } from '../awake.js';
import { openBandSettings } from '../band-box.js';
import { countThisWeek, dayOf } from '../dates.js';
import { el } from '../dom.js';
import { openLessonBox } from '../lesson-box.js';
import { lessonParts } from '../lesson-parts.js';
import { isMinor, lessonPick, lessonPitch, loadModules } from '../lessons.js';
import { openLogForm } from '../log-form.js';
import { chosenSession, isFinished, lastModuleFirst, nextSession } from '../path.js';
import { changePractice } from '../practice.js';
import { getSessions, getSettings, save } from '../storage.js';
import { takeTurn } from '../turns.js';
import { SOUNDS } from '../../tools/arranger.js';
import { metronomePanel } from '../../tools/metronome.js';
import { timerPanel } from '../../tools/timer.js';

let page;
let chosenId = null; // a lesson picked by hand, until it is logged

export function chooseLesson(id) {
  chosenId = id;
  location.hash = '#today';
}

export async function render(section) {
  const pickedAnother = chosenId && chosenId !== page?.lessonId;
  const settings = await getSettings();
  // Leave a session alone once it has started, apart from how the band sounds.
  if (page?.isBusy() && !pickedAnother) {
    page.tune(settings);
    return;
  }
  const [sessions, modules] = await Promise.all([getSessions(), loadModules()]);
  // The same goes for a tempo or chord you've set, unless something here is out of date.
  const basis = JSON.stringify([chosenId, settings.weeklyTarget, dayOf(new Date()), sessions.map(({ id }) => id)]);
  if (page?.basis === basis) {
    page.tune(settings);
    return;
  }
  page?.stop();
  page = { ...practicePage({ section, settings, sessions, modules }), basis };
}

function practicePage({ section, settings, sessions, modules }) {
  const places = modules.flatMap((module) => module.units.flatMap((unit) => unit.lessons.map((lesson, i) => (
    { lesson, unit, text: `${module.title} · session ${i + 1} of ${unit.lessons.length}` }))));
  const lessons = places.map((place) => place.lesson);
  const chosen = lessons.find((lesson) => lesson.id === chosenId);
  const session = chosen ? chosenSession(chosen, sessions) : nextSession(lastModuleFirst(modules.map(({ units }) => units.flatMap((unit) => unit.lessons)), sessions), sessions);
  const { lesson } = session;
  const key = lessonPitch(lesson);

  let drillBpm = null; // the tempo you finished the drill at
  let resumePulse = true; // whether the pulse was on before a pause

  const { unit } = places.find((place) => place.lesson === lesson);
  const guided = lessonParts({
    ...session,
    unitLessons: unit.lessons,
    following: settings.neckFollow === 1,
    onFollowing: (on) => save({ settings: { neckFollow: Number(on) } }).catch(console.error),
    onBacking: (when) => pulse.refresh(when),
  });
  const pulse = metronomePanel({
    id: 'lesson',
    bpm: session.bpm,
    note: () => key,
    key: () => lesson.key,
    onRunning: (on) => awake.set('pulse', on),
    backing: guided.backing,
    level: SOUNDS[settings.bandLevel],
    onLevel: (level) => save({ settings: { bandLevel: SOUNDS.indexOf(level) } }).catch(console.error),
    onChord: guided.mark,
    onSettings: () => openBandSettings(pulse),
    quiet,
  });
  pulse.metronome.tune(settings);
  const timer = timerPanel({
    onChange: (now, before) => {
      awake.set('timer', now.status === 'running');
      if (now.status === 'running' && before.status !== 'running') {
        takeTurn(quiet);
        // The pulse comes in with the session. After a pause, only if it was on before.
        if (before.status !== 'paused' || resumePulse) pulse.start();
      } else if (now.status !== 'running' && before.status === 'running') {
        resumePulse = pulse.metronome.running;
        pulse.stop();
      }
      if (before.part === 0 && now.part > 0) drillBpm = pulse.metronome.bpm;
      if (now.status === 'ready') {
        drillBpm = null;
        resumePulse = true;
        guided.show('intro');
      } else if (now.part !== before.part || before.status === 'ready') {
        guided.goTo(now);
      }
      if (now.status === 'done' && before.status !== 'done') log();
    },
    onTick: guided.follow,
    onSeek: guided.goTo,
  });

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
  const chooseAnother = () => openLessonBox({
    modules,
    current: lesson.id,
    finished: new Set(lessons.filter((each) => isFinished(each, sessions)).map(({ id }) => id)),
    onPick: ({ id }) => { chosenId = id; render(section).catch(console.error); },
  });
  /** When a jam starts: a running session is paused, so it can carry on later. */
  function quiet() {
    timer.pause();
    pulse.stop();
  }
  function stop() {
    pulse.stop();
    timer.reset();
  }

  const week = countThisWeek(sessions);
  const head = el('div', { className: 'practice-head' },
    el('p', { className: 'muted' }, session.review ? 'Review, a little faster this time' : places.find((place) => place.lesson === lesson).text),
    el('h2', {}, el('button', { type: 'button', className: 'lesson-name', onclick: chooseAnother }, lesson.title)),
    el('div', { className: 'row' },
      el('button', { type: 'button', onclick: log }, 'Log session'),
      el('span', { className: 'muted' }, `${week} of ${settings.weeklyTarget} this week`)));
  section.replaceChildren(el('div', { className: 'practice' },
    head, timer.panel, guided.neck, guided.guide, guided.tab, pulse.panel));
  guided.draw();

  // The Jam tab starts from this lesson too.
  const pick = lessonPick(lesson);
  // Jam and Notes start in the lesson's key. Jam names a minor chord's shapes by their letter.
  changePractice({ pc: key, mode: lesson.neck.show, pick: lesson.neck.shape ? pick[0] : pick, minor: isMinor(lesson), lessonMinor: isMinor(lesson) });

  return {
    lessonId: lesson.id,
    isBusy: () => pulse.metronome.running || timer.timer.state().status !== 'ready',
    tune: (latest) => pulse.metronome.tune(latest),
    stop,
  };
}
