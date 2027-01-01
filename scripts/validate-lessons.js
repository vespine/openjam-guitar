// Checks every module and lesson: the right fields, and the right notes.
// Run it after changing a lesson: node scripts/validate-lessons.js

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isVoicing, parseFrets, shapesOf } from '../theory/caged.js';
import { keyChords, majorFive, parseChord } from '../theory/keys.js';
import { drillSteps } from '../app/steps.js';
import { hasChords } from '../tools/arranger.js';

const DRILL_SECONDS = 180;
const FOCUS_SECONDS = 300;
const STRUM = /^([DLH-][U-]){4}$/; // down on the beat, up in between
const readJson = (...path) => JSON.parse(readFileSync(join(...path), 'utf8'));
const schema = (name) => readJson(import.meta.dirname, '../schema', `${name}.schema.json`);
const LESSON = schema('lesson');
const MODULE = schema('module');

const KINDS = {
  object: ['a group of fields', (v) => typeof v === 'object' && v !== null && !Array.isArray(v)],
  array: ['a list', Array.isArray],
  string: ['text', (v) => typeof v === 'string'],
  integer: ['a whole number', Number.isInteger],
};

/** Checks a value against the parts of JSON Schema that our schemas use. */
function checkFields(value, rules, at = '') {
  const name = at || 'the file';
  const [kind, isKind] = KINDS[rules.type];
  if (!isKind(value)) return [`${name} should be ${kind}`];
  const found = [];
  if (rules.type === 'object') {
    const path = (field) => (at ? `${at}.${field}` : field);
    for (const field of rules.required) {
      if (value[field] === undefined) found.push(`${path(field)} is missing`);
    }
    for (const [field, inner] of Object.entries(value)) {
      if (inner === undefined) continue;
      if (!Object.hasOwn(rules.properties, field)) found.push(`${path(field)} is not a known field`);
      else found.push(...checkFields(inner, rules.properties[field], path(field)));
    }
  }
  if (rules.type === 'array') {
    if (value.length < rules.minItems) found.push(`${name} needs at least ${rules.minItems}`);
    if (value.length > rules.maxItems) found.push(`${name} can have at most ${rules.maxItems}`);
    value.forEach((item, i) => found.push(...checkFields(item, rules.items, `${at}[${i}]`)));
  }
  if (rules.minLength && !value.trim()) found.push(`${name} is empty`);
  if (rules.pattern && !new RegExp(rules.pattern, 'u').test(value)) found.push(`${name} does not look right: ${value}`);
  if (rules.enum && !rules.enum.includes(value)) found.push(`${name} should be one of ${rules.enum.join(', ')}`);
  if (value < rules.minimum) found.push(`${name} should be at least ${rules.minimum}`);
  if (value > rules.maximum) found.push(`${name} should be at most ${rules.maximum}`);
  return found;
}

export function canFinger(frets, fingers) {
  const placed = [];
  for (let i = 0; i < 6; i++) {
    const open = frets[i] === 'x' || frets[i] === 0;
    if (open ? fingers[i] !== String(frets[i]) : !/[1-4]/.test(fingers[i])) return false;
    if (!open) placed.push([Number(fingers[i]), frets[i]]);
  }
  // One finger holds one fret, and a higher finger is never behind a lower one.
  return placed.every(([finger, fret]) => placed.every(([other, otherFret]) => (
    finger === other ? fret === otherFret : finger > other || fret <= otherFret)));
}

const partsOf = (lesson) => [...drillSteps(lesson), ...lesson.steps, lesson.apply];

function checkPartNeck({ show, shapes, boxes, lesson }, key) {
  if (Boolean(lesson) === Boolean(show || shapes || boxes)) return ["a part's neck needs either a lesson or something to show"];
  if (lesson) return [];
  const [wanted, other] = show === 'chord' ? ['shapes', boxes] : ['boxes', shapes];
  if (other || !(shapes ?? boxes) || !show) return [`a part's neck with ${show} needs ${wanted}`];
  const known = shapesOf(key);
  return shapes?.every((shape) => known.includes(shape)) === false ? [`neck.shapes should be from ${known.join(', ')}`] : [];
}

/** The chords of another lesson only work if it comes first, in the same unit and key. */
export function checkBorrowed(lesson, unitLessons) {
  const earlier = unitLessons.slice(0, unitLessons.findIndex(({ id }) => id === lesson.id));
  return partsOf(lesson).flatMap(({ neck }) => (neck?.lesson ? [neck.lesson] : []))
    .filter((id) => !earlier.some((each) => each.id === id && each.chords && each.key === lesson.key))
    .map((id) => `neck.lesson ${id} is not an earlier lesson with chords in this unit and key`);
}

export function checkLesson(lesson) {
  const found = checkFields(lesson, LESSON);
  if (found.length) return found;
  // A minor key can borrow the major 5.
  const family = [...keyChords(lesson.key).map(({ name }) => name), ...(parseChord(lesson.key).minor ? [majorFive(lesson.key)] : [])];
  for (const { name, frets, fingers, altFingers = fingers } of lesson.chords ?? []) {
    if (!family.includes(name)) found.push(`${name} is not in the key of ${lesson.key}`);
    if (!isVoicing(parseFrets(frets), name)) found.push(`${name} ${frets} does not play ${name}`);
    for (const each of new Set([fingers, altFingers])) {
      if (!canFinger(parseFrets(frets), each)) found.push(`${name} ${frets} can't be played with fingers ${each}`);
    }
  }
  const { steps, text, band: drillBand, strum: drillStrum } = lesson.drill;
  if (!steps && !text) found.push('drill needs text or steps');
  if (steps && (text || drillBand || drillStrum)) found.push('drill with steps should not have its own text or band');
  for (const { band, strum, neck } of partsOf(lesson)) {
    if (neck) found.push(...checkPartNeck(neck, lesson.key));
    if (strum && !STRUM.test(strum)) found.push(`strum ${strum} should go down on the beat and up in between`);
    if (strum && /^-+$/.test(strum)) found.push(`strum ${strum} has no strums`);
    if (!band) continue;
    if (hasChords(band.sound) !== Boolean(band.chords)) found.push(`band with ${band.sound} should ${band.chords ? 'not ' : ''}have chords`);
    for (const name of band.chords ?? []) {
      if (!family.includes(name)) found.push(`the band plays ${name}, which is not in the key of ${lesson.key}`);
    }
  }
  const total = (list) => list.reduce((sum, step) => sum + step.seconds, 0);
  if (total(lesson.steps) !== FOCUS_SECONDS) found.push(`steps take ${total(lesson.steps)} seconds, but Focus is ${FOCUS_SECONDS}`);
  if (total(drillSteps(lesson)) !== DRILL_SECONDS) found.push(`drill steps take ${total(drillSteps(lesson))} seconds, but Drill is ${DRILL_SECONDS}`);
  const { show, shape, box } = lesson.neck;
  if (show === 'chord' && box) found.push('neck.box only goes with a pentatonic');
  if (show !== 'chord' && shape) found.push('neck.shape only goes with chord');
  else if (shape && !shapesOf(lesson.key).includes(shape)) found.push(`neck.shape should be one of ${shapesOf(lesson.key).join(', ')}`);
  return found;
}

/** Checks everything in modules/. Returns a list of problems, empty if all is well. */
export function checkModules(root) {
  const found = [];
  const folders = readdirSync(join(root, 'modules'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const listed = readJson(root, 'modules/index.json');
  if ([...listed].sort().join() !== folders.sort().join()) found.push(`modules/index.json lists ${listed}, but the folders are ${folders}`);

  for (const id of folders) {
    const module = readJson(root, 'modules', id, 'module.json');
    const wrong = checkFields(module, MODULE);
    if (module.id !== id) wrong.push(`id should be ${id}`);
    found.push(...wrong.map((problem) => `${id}/module.json: ${problem}`));
    if (wrong.length) continue;

    const wanted = module.units.flatMap((unit) => unit.lessons);
    const files = readdirSync(join(root, 'modules', id, 'lessons')).map((file) => file.replace(/\.json$/, ''));
    for (const lesson of wanted.filter((name, i) => wanted.indexOf(name) !== i)) found.push(`${id}/module.json lists ${lesson} twice`);
    for (const lesson of wanted.filter((name) => !files.includes(name))) found.push(`${id}/module.json lists ${lesson}, which has no file`);
    for (const file of files) {
      if (!wanted.includes(file)) found.push(`${id}/lessons/${file}.json is not in module.json`);
      const lesson = readJson(root, 'modules', id, 'lessons', `${file}.json`);
      const inLesson = checkLesson(lesson);
      if (lesson.id !== file) inLesson.push(`id should be ${file}`);
      const unit = module.units.find((each) => each.lessons.includes(file));
      if (unit && !inLesson.length) {
        inLesson.push(...checkBorrowed(lesson, unit.lessons.filter((name) => files.includes(name)).map((name) => readJson(root, 'modules', id, 'lessons', `${name}.json`))));
      }
      found.push(...inLesson.map((problem) => `${id}/lessons/${file}.json: ${problem}`));
    }
  }
  return found;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkModules(join(import.meta.dirname, '..'));
  console.log(problems.length ? problems.join('\n') : 'All lessons are fine.');
  process.exitCode = problems.length ? 1 : 0;
}
