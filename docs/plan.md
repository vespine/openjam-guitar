# OpenJam Guitar: plan

## Summary

A free, open-source guitar tutor as an offline web app (PWA on GitHub Pages) that turns
10-minute sessions into steady progress. First module: Jam in a key.

- Start fresh, reuse what works from the Ten-minute guitar prototype.
- Offline and no API: audio, lessons and progress all run in the browser.
- Lessons are data, not code: each module is a folder of lesson files.
- Listening (pitch detection) comes later, on purpose.
- Built for one player first, open to everyone later.

## Who it's for

An intermediate player who knows open chords and reads tab, is stuck on a plateau, has
10 minutes a few times a week, and wants to play with other people.

## Core jobs

1. Pick today's session from a structured path.
2. Run the session: timer, metronome, numbered steps, tab and fretboard views.
3. Record tempo reached, how it felt, a note.
4. Show progress: sessions per week, tempo over time, lessons done.
5. Bring old material back for review.

## Not in scope (for now)

Video lessons, AI feedback, accounts and sync, copyrighted song tabs, grading playing by ear.

## Teaching approach

Session (10 minutes): 3 min warm-up drill to a click (tempo logged), 5 min focus
(numbered steps, tab, fretboard), 2 min apply (a fill, a progression, a phrase).

Every lesson states finger placement, order, tempo and a clear "done when". Every
fourth session reviews an older lesson at a slightly higher tempo.

Jam in a key: one key per unit, four sessions each (chords, one zone, fills, jam), in
the order E, A, G, Em, D, C, Am, F, Dm, B flat. Each minor key comes after the major key it shares its
notes with. Minor units use the minor 5, and add the major 5 in session 4.

## Roadmap

| Version | Module | Gate to move on |
| --- | --- | --- |
| v0.1 | Core + Jam in a key (E, A, G, D, C) | Installs offline on the tablet; E unit works end to end |
| v0.2 | Backing tracks from a built-in synth: each lesson step says what the band plays (`band`), and the player picks the most to hear | A full jam session works with no internet |
| v0.3 | F and B flat (done), Em, Am and Dm (done). Ear and key-finding: see Maybe later | |
| v0.3.5 | Across the neck: CAGED shapes and boxes, joined up. C and A shapes in C (done). Then G, E and D shapes in C, and the same in G | The first four sessions are worth playing |
| v0.4 | Listening: tuner and single-note checks (pitchy) | Note checks dependable on the tablet's mic |
| v0.5 | Classical module: arpeggio studies, notation via alphaTab | A month of real use |
| v0.6 | Open to everyone: contributor guide, schema docs, CI validator | |

## Maybe later

**MIDI out**, so the band can play through your own gear. An optional extra: the built-in band stays the default, because
Safari and Firefox for Android have no Web MIDI, and Android's own synth doesn't seem to be open to web apps.

1. Test first: a hidden page that lists the MIDI devices the tablet sees and plays a beat through one. Stop here if it's unreliable.
2. "This tablet" or a MIDI device in the band settings, going back to the tablet if it's unplugged.
3. Drums, bass and chords on separate channels. USB first; Bluetooth is looser, and Wi-Fi needs another app.
4. Lights and Follow timed to the MIDI, which skips the tablet's sound delay (about 430 ms).
5. Stop must never leave a note hanging.

Smaller alternative: save a progression as a MIDI file.

**Notes quiz**, on the Notes tab, which so far shows the notes or a scale on any string. "Find C on the A string", then tap the
fret; no listening. Nothing locked, a quick test to skip a string you know, a map of new, learning and known notes, and slow notes
asked more often. Then playing along with a called note, and intervals. The string view should also help the fingerstyle lessons.

**Ear trainer**: home or away, name the change, find the key. Important, but it may belong in a module or app of its own, or start as
a beta trial. Not decided.

## Decisions

| Area | Choice |
| --- | --- |
| Platform | PWA on GitHub Pages |
| Code | Plain ES modules, no build step |
| Lessons | JSON per module, checked by a schema |
| Storage | IndexedDB, JSON export and import |
| Licences | GPL v3 (code), CC BY-SA 4.0 (lessons) |
| Notation | Own tab renderer now; alphaTab (MPL-2.0) later |
| Colours | Default theme Stage (charcoal, amber, teal); high-viz, pastel and others later, with a picker on the Log tab |
| Listening | pitchy (MIT) from v0.4; audiojs pitch-detection (MIT) for chords and key |

## Open questions

- Generated backing tracks, your own audio files, or both?
- Left-handed fretboard view?
- Second module: classical and fingerstyle, or ear and key-finding?

## Example lesson file

`schema/lesson.schema.json` describes every field. `node scripts/validate-lessons.js`
checks the fields, and that every chord really plays the notes in its name.

```json
{
  "id": "jam-e-1",
  "title": "Key of E: the chords",
  "key": "E",
  "intro": "Songs in E mostly use these chords...",
  "drill": { "text": "E, A, B, E: one strum per beat", "startBpm": 60 },
  "steps": [{ "text": "Finger each chord in the tab...", "seconds": 60 }, "..."],
  "apply": "Put the four chords in your own order and strum a groove.",
  "done": "Both progressions loop 4 times at 60 BPM without a gap.",
  "chords": [{ "name": "E", "frets": "022100", "fingers": "023100" }],
  "neck": { "show": "chord" }
}
```
