// Reads the modules and lessons, which are plain JSON files in modules/.

import { fretRange, minorVoicings, parseFrets } from '../theory/caged.js';
import { chordFamily } from '../theory/keys.js';
import { pitchClass } from '../theory/notes.js';
import { neckModel } from '../tools/fretboard.js';
import { chordTab } from '../tools/tab.js';

async function read(path) {
  const response = await fetch(`modules/${path}`);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
}

let loading;

/** Every module, with its lessons filled in: [{ title, summary, units: [{ title, lessons: [lesson] }] }]. */
export function loadModules() {
  loading ??= readModules().catch((error) => {
    loading = undefined; // so the next visit tries again
    throw error;
  });
  return loading;
}

async function readModules() {
  const ids = await read('index.json');
  return Promise.all(ids.map(async (id) => {
    const module = await read(`${id}/module.json`);
    const units = await Promise.all(module.units.map(async (unit) => ({
      ...unit,
      lessons: await Promise.all(unit.lessons.map((lesson) => read(`${id}/lessons/${lesson}.json`))),
    })));
    return { ...module, units };
  }));
}

/** The CAGED shape or box the lesson's neck picks out, or 'all'. */
export const lessonPick = ({ neck }) => neck.shape ?? neck.box ?? 'all';

/** The lesson's neck, with another shape or box picked, or a chord to play over, if given. */
export function lessonNeck(lesson, { pick = lessonPick(lesson), over } = {}) {
  return neckModel({ pc: pitchClass(lesson.key), mode: lesson.neck.show, pick, over });
}

/**
 * How to play chords 1 to 6 of the lesson's key: [{ name, frets, fingers, taught }].
 * `taught` marks the lesson's own chords. A lesson without chords uses those of the session before it in its unit. Chords no lesson
 * teaches (2 and 3) use the fullest shape that stays in the same frets as the others, or the nearest.
 */
export function keyVoicings(lesson, unitLessons) {
  const { chords } = unitLessons.slice(0, unitLessons.findIndex(({ id }) => id === lesson.id) + 1).findLast((each) => each.chords);
  const [zoneFirst, zoneLast] = fretRange(chords.flatMap(({ frets }) => parseFrets(frets)));
  const outside = ({ frets }) => {
    const [first, last] = fretRange(parseFrets(frets));
    return Math.max(0, zoneFirst - first) + Math.max(0, last - zoneLast);
  };
  return chordFamily(lesson.key).map((name) => {
    const chord = chords.find((each) => each.name === name);
    if (chord) return { ...chord, taught: true };
    return minorVoicings(name).sort((a, b) => outside(a) - outside(b))[0];
  });
}

/** The lesson's chords as tab or, without any, the tab of the box or shape on its neck. */
export function lessonTab(lesson) {
  if (!lesson.chords) return lessonNeck(lesson).tab;
  return chordTab(lesson.chords.map(({ name, frets }) => [name, parseFrets(frets)]));
}
