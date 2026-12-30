import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, parseBackup } from '../app/backup.js';

const session = {
  id: 'a1', ts: 1798416000000, day: '2026-12-28',
  title: 'Key of E: the chords', bpm: 72, feel: 2, note: '',
};
const data = { sessions: [session], settings: { weeklyTarget: 4 } };
const file = (changes = {}) => JSON.stringify({ ...makeBackup(data), ...changes });

test('an exported file imports back unchanged', () => {
  assert.deepEqual(parseBackup(file()), data);
});

test('a backup records when it was made', () => {
  const backup = makeBackup(data, new Date('2026-12-28T08:00:00Z'));
  assert.equal(backup.exportedAt, '2026-12-28T08:00:00.000Z');
});

test('fields added by later features survive a round trip', () => {
  const sessions = [{ ...session, lesson: 'jam-e-1' }];
  assert.deepEqual(parseBackup(file({ sessions })).sessions, sessions);
});

test('a session may leave out tempo, feel and note', () => {
  const sessions = [{ id: 'b', ts: 1, day: '2026-01-01', bpm: null }];
  assert.deepEqual(parseBackup(file({ sessions })).sessions, sessions);
});

test('files that are not backups are refused', () => {
  for (const text of ['', 'not json', 'null', '[]', '{}', '{"app":"other","version":1}']) {
    assert.throws(() => parseBackup(text), /not an OpenJam Guitar backup/, text);
  }
});

test('a backup from a newer app version is refused', () => {
  assert.throws(() => parseBackup(file({ version: 2 })), /newer version/);
});

test('damaged sessions are refused', () => {
  const bad = [
    null, { ...session, id: '' }, { ...session, id: 5 }, { ...session, ts: 'x' },
    { ...session, ts: 1e300 }, { ...session, day: '28/12/2026' }, { ...session, bpm: '72' },
    { ...session, bpm: -1 }, { ...session, feel: 9 }, { ...session, title: {} },
    { ...session, note: 3 }, { ...session, lesson: 1 }, { ...session, repeat: 'yes' }, { ...session, review: 1 },
  ];
  for (const s of bad) {
    assert.throws(() => parseBackup(file({ sessions: [session, s] })), /damaged/, JSON.stringify(s));
  }
  assert.throws(() => parseBackup(file({ sessions: undefined })), /damaged/);
});

test('damaged settings are refused', () => {
  const bad = [null, [], { weeklyTarget: 0 }, { weeklyTarget: '3' }, { pulseNote: 12 }, { pulseNote: 'E' }];
  for (const settings of bad) {
    assert.throws(() => parseBackup(file({ settings })), /damaged/, JSON.stringify(settings));
  }
});

test('settings this version does not know are ignored', () => {
  const settings = { weeklyTarget: 3, surprise: true };
  assert.deepEqual(parseBackup(file({ settings })).settings, { weeklyTarget: 3 });
});

test('the key is kept, and an old saved tempo is dropped', () => {
  const settings = { weeklyTarget: 3, bpm: 92, pulseNote: 9 };
  assert.deepEqual(parseBackup(file({ settings })).settings, { weeklyTarget: 3, pulseNote: 9 });
});

test('your own progression is kept, and a damaged one refused', () => {
  const settings = { jamProgression: 4, jamCustom: { numbers: [1, 6, 4, 5], minor: false } };
  assert.deepEqual(parseBackup(file({ settings })).settings, settings);
  assert.throws(() => parseBackup(file({ settings: { jamCustom: { numbers: [1, 9, 4, 5], minor: false } } })), /damaged/);
});

test('what the Notes tab shows is kept, but only if it makes sense', () => {
  const file = (settings) => JSON.stringify({ app: 'openjam-guitar', version: 1, sessions: [], settings });
  const notes = { notesStrings: 63, notesShow: 2, notesLevel: 0 };
  assert.deepEqual(parseBackup(file(notes)).settings, notes);
  for (const bad of [{ notesStrings: 0 }, { notesStrings: 64 }, { notesShow: 9 }, { notesLevel: -1 }]) assert.throws(() => parseBackup(file(bad)), /damaged/);
});
