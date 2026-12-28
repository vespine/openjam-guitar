# OpenJam Guitar: notes for Claude Code

OpenJam Guitar is a free, open-source guitar tutor that runs offline in the browser.
It turns 10-minute practice sessions into steady progress. The first module is
**Jam in a key**: chord families, CAGED zones and pentatonic fills, one key at a time.

The full plan is in `docs/plan.md`. Read it before starting any new feature.

## House rules

- **No build step.** Plain HTML, CSS and ES modules served as static files from GitHub Pages.
  No bundler, no framework, no npm runtime dependencies. Dev-only tools (tests, a
  lesson validator) may use Node's built-in modules.
- **Offline first.** The app must work with no network after the first visit:
  service worker, web app manifest, and every asset (fonts included) served from this
  repo. No CDN links, no analytics, no API calls.
  After changing any app file, run `node scripts/update-sw.js` so `sw.js` lists it and
  installed copies see the update. A test fails if you forget.
- **Private by default.** Progress lives in IndexedDB on the device. Export and import
  as a JSON file. Nothing leaves the device.
- **Lessons are data.** Lesson content lives in `modules/<id>/` as JSON files that
  match `schema/lesson.schema.json`. Code never hard-codes lesson text.
- **Theory must be right.** Every music-theory helper (notes, keys, chords, CAGED
  zones, pentatonic boxes, tab generators) has unit tests with known answers, e.g.
  E major open = `022100`, A minor pentatonic Box 1 = frets 5 to 8. Run
  `node --test` before every commit.
- **Tablet first.** This is a tablet app. Design every screen for a Galaxy Tab S8 Ultra
  in landscape (about 1480 x 880), then portrait, and use the space. A phone gets its own simpler layout
  below 600px wide: it must be usable, but never shrink, hide or reorder anything on the
  tablet to suit it. Touch targets at least 44px, inputs at least 16px, works in dark rooms.
- **Colours live in themes.** Only `app/themes.css` sets colours, named by job
  (`--root-note`, `--on-primary`). Never rely on colour alone: on the neck, extra scale
  notes also get a dashed outline, so a black and white theme still works.
- **Small steps.** One feature per change, with a short commit message saying what
  now works.
- **Merging.** Changes the owner asked for can go straight into `main` without asking
  again, once every test and browser check passes. Never force-push `main`. Afterwards,
  check that the live site matches. Ask first about anything they didn't ask for.

## Folder layout (target)

```
index.html  manifest.webmanifest  sw.js
app/        views, engine, storage
fonts/  icons/
tools/      metronome.js  timer.js  fretboard.js  tab.js
theory/     notes.js  keys.js  caged.js  boxes.js  (+ *.test.js)
modules/jam/module.json
modules/jam/lessons/*.json
schema/lesson.schema.json
scripts/    validate-lessons.js  update-sw.js
test/       tests for app/ and sw.js
reference/  ten-minute-guitar.html (the prototype, for porting only)
docs/       plan.md
```

## The prototype

`reference/ten-minute-guitar.html` is a working single-file prototype. Port from it:
the fretboard (horizontal, notes or intervals, CAGED and pentatonic box windows),
metronome (Web Audio lookahead scheduler, tap tempo), 3-5-2 session timer,
`tabStr` / `chordTab` / `boxNotes` helpers, and the Jam in a key lessons
(`JAMKEYS`, `makeJam`). Do not copy its single-file structure, its Google Fonts
link or its `claude.use('db')` sync code.

## v0.1 build order

1. App shell: views (Today, Neck, Log, Library), manifest, service worker,
   IndexedDB store with JSON export and import.
2. Theory core ported from the prototype, with tests.
3. Tools: metronome, timer, fretboard view, tab block.
4. Lesson schema and validator; convert Jam in a key into `modules/jam/`.
5. Session runner: today's lesson, 3-5-2 session, log tempo and feel, review every
   fourth session.
6. Release check: installs on the tablet, works in airplane mode, finishes the E unit.

## Licences

Code: GPL v3 (`LICENSE`). Lesson content in `modules/`: CC BY-SA 4.0 (`LICENSE-CONTENT`).
