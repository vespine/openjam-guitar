import test from 'node:test';
import assert from 'node:assert/strict';
import { bandNotes } from './band.js';
import { chordFamily, chordNotes, keyName } from '../theory/keys.js';
import { pitchClass } from '../theory/notes.js';

const bar = (sound, chord = 'E') => [0, 1, 2, 3].flatMap((beat) => bandNotes({ sound, chord, beat })
  .map((note) => ({ ...note, at: beat + note.after })));
const kinds = (sound) => [...new Set(bar(sound).map(({ kind }) => kind))].sort();

test('each sound adds a layer', () => {
  assert.deepEqual(kinds('drums'), ['hat', 'kick', 'snare']);
  assert.deepEqual(kinds('bass'), ['bass', 'hat', 'kick', 'snare']);
  assert.deepEqual(kinds('band'), ['bass', 'chord', 'hat', 'kick', 'snare']);
});

test('kick on 1 and 3, snare on 2 and 4', () => {
  const at = (kind) => bar('drums').filter((note) => note.kind === kind).map((note) => note.at);
  assert.deepEqual(at('kick'), [0, 2]);
  assert.deepEqual(at('snare'), [1, 3]);
});

test('the bass starts each bar on the root: E is E2, 82 Hz', () => {
  assert.equal(bar('bass').find(({ kind }) => kind === 'bass').midi, 40);
});

test('in every key, bass and chords only play notes of the chord, in a range a tablet can play', () => {
  for (let pc = 0; pc < 12; pc++) {
    for (const chord of chordFamily(keyName(pc, 'major'))) {
      const wanted = chordNotes(chord).map(pitchClass);
      const notes = bar('band', chord);
      for (const { kind, midi } of notes.filter((note) => note.midi)) {
        assert.ok(wanted.includes(midi % 12), `${chord} ${kind} ${midi}`);
        assert.ok(midi >= 40 && midi <= 72, `${chord} ${kind} ${midi}`);
      }
      const played = new Set(notes.filter(({ kind }) => kind === 'chord').map(({ midi }) => midi % 12));
      assert.equal(played.size, 3, `${chord} has all three notes`);
    }
  }
});

test('the band plays all four notes of a seventh, no louder than a plain chord', () => {
  const chords = (name) => bar('band', name).filter(({ kind }) => kind === 'chord');
  assert.deepEqual(new Set(chords('E7').map(({ midi }) => midi % 12)), new Set(chordNotes('E7').map(pitchClass)));
  const loud = (name) => chords(name).reduce((sum, { level }) => sum + level, 0);
  assert.ok(Math.abs(loud('E7') - loud('E')) < 1e-9);
});
