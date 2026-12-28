// Reads the modules and lessons, which are plain JSON files in modules/.

import { parseFrets } from '../theory/caged.js';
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

export function lessonNeck({ key, neck }) {
  return neckModel({ pc: pitchClass(key), mode: neck.show, pick: neck.shape ?? neck.box ?? 'all' });
}

/** The lesson's chords as tab or, without any, the tab of the box or shape on its neck. */
export function lessonTab(lesson) {
  if (!lesson.chords) return lessonNeck(lesson).tab;
  return chordTab(lesson.chords.map(({ name, frets }) => [name, parseFrets(frets)]));
}
