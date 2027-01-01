// Reads the modules and lessons, which are plain JSON files in modules/.

import { fretRange, parseFrets, voicingsOf } from '../theory/caged.js';
import { keyChords, majorFive, parseChord } from '../theory/keys.js';
import { pitchClass } from '../theory/notes.js';
import { neckModel, shapesModel, voicingModel } from '../tools/fretboard.js';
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

export const lessonPitch = ({ key }) => pitchClass(parseChord(key).root);
export const isMinor = ({ key }) => parseChord(key).minor;

/** The lesson's neck, with something else to show, another shape or box picked (or a list of them), or a chord to play over, if given. */
export function lessonNeck(lesson, { show = lesson.neck.show, pick = lessonPick(lesson), over } = {}) {
  if (show === 'chord' && Array.isArray(pick)) return shapesModel({ name: lesson.key, shapes: pick });
  if (show === 'chord' && isMinor(lesson)) return voicingModel({ name: lesson.key }, pick);
  return neckModel({ pc: lessonPitch(lesson), mode: show, pick, over });
}

/**
 * What the neck and tab show during one part of a lesson: { from, show, pick, own }. `neck` is the part's own, if it has one.
 * `from` is the lesson whose chords it uses: this one or an earlier one in its unit. `own` is whether the part picked shapes or boxes.
 */
export function partNeck(lesson, neck, unitLessons) {
  const from = neck?.lesson ? unitLessons.find(({ id }) => id === neck.lesson) : lesson;
  const pick = neck?.shapes ?? neck?.boxes;
  return { from, show: neck?.show ?? from.neck.show, pick: pick ?? lessonPick(from), own: Boolean(pick) };
}

/**
 * How to play the six chords of the lesson's key: [{ number, name, frets, fingers, taught }].
 * `taught` marks the lesson's own chords. A lesson without chords uses those of an earlier session in its unit, the one closest to
 * its box. Chords no lesson teaches use the fullest shape that stays in the same frets as the others, or the nearest.
 * In a minor key, a lesson that teaches the major 5 has it in place of the minor one.
 */
export function keyVoicings(lesson, unitLessons) {
  const chords = lesson.chords ?? chordsNearBox(lesson, unitLessons);
  const [zoneFirst, zoneLast] = rangeOf(chords);
  const outside = ({ frets }) => {
    const [first, last] = fretRange(parseFrets(frets));
    return Math.max(0, zoneFirst - first) + Math.max(0, last - zoneLast);
  };
  const teaches = (name) => chords.some((chord) => chord.name === name);
  return keyChords(lesson.key).map(({ number, name: usual }) => {
    const name = number === 5 && teaches(majorFive(lesson.key)) ? majorFive(lesson.key) : usual;
    const chord = chords.find((each) => each.name === name);
    if (chord) return { number, ...chord, taught: true };
    return { number, ...voicingsOf(name).sort((a, b) => outside(a) - outside(b))[0] };
  });
}

const rangeOf = (chords) => fretRange(chords.flatMap(({ frets }) => parseFrets(frets)));

function chordsNearBox(lesson, unitLessons) {
  const [[first, last]] = lessonNeck(lesson).windows;
  const distance = ({ chords }) => {
    const [from, to] = rangeOf(chords);
    return Math.abs(from - first) + Math.abs(to - last);
  };
  return unitLessons.slice(0, unitLessons.findIndex(({ id }) => id === lesson.id))
    .filter(({ chords }) => chords)
    .reduce((nearest, each) => (distance(each) <= distance(nearest) ? each : nearest)).chords;
}

/** The lesson's chords as tab or, without any, the tab of the box or shape on its neck. */
export function lessonTab(lesson) {
  if (!lesson.chords) return lessonNeck(lesson).tab;
  return chordTab(lesson.chords.map(({ name, frets }) => [name, parseFrets(frets)]));
}
