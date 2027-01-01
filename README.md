# OpenJam Guitar

**Learn to jam. Ten minutes a day, no internet required.**

OpenJam Guitar is a free, open-source guitar tutor that runs offline in your browser.
Short, structured practice sessions with a built-in metronome, fretboard and tab views,
and progress tracking. It starts with learning to jam in any key: chord families,
CAGED shapes and pentatonic fills. Lessons are plain data files, so anyone can add a
module.

> Status: early development. The app shell installs and works offline; the Jam in a key module works from start to finish: 40 lessons in ten keys, a second module, Across the neck, has its first four lessons, and the Notes tab shows the notes or a scale on any string.

## What it will do

- Tell you exactly what to practise today, from a structured path
- Run a 10-minute session: 3 minutes of drill, 5 of focus, 2 of applying it
- Show chords, scales and boxes on a fretboard view, plus tab for every exercise
- Track tempo and sessions per week, and bring old lessons back for review
- Work fully offline once installed, with your progress kept on your device

## First module: Jam in a key

One key per week (E, A, G, D, C, F, B♭), four short sessions each:

1. **The chords:** the key's chord family and the progressions heard at every jam
2. **One zone:** the same chords as CAGED shapes in one area of the neck
3. **Fills:** the pentatonic box that sits on that zone
4. **Jam:** play along, chords first, then chords and fills

## Running it locally

It's a static site with no build step:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

After changing any app file, refresh the offline file list, then run the tests
(Node 22 or later, nothing to install):

```
node scripts/validate-lessons.js
node scripts/update-sw.js
node --test
```

## Licence

Copyright (c) 2026 vespine.

Code is licensed under the GNU GPL v3 ([LICENSE](LICENSE)). Lesson content in `modules/` is
CC BY-SA 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)). The Barlow fonts in `fonts/` are under
the SIL Open Font License ([OFL.txt](fonts/OFL.txt)).
