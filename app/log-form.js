import { choices } from './choices.js';
import { dayOf } from './dates.js';
import { el } from './dom.js';
import { save } from './storage.js';

/** Asks how the session went, then saves it. `onSaved` runs once it is safely stored. */
export function openLogForm({ session: { lesson, review }, bpm, onSaved }) {
  let feel = 2;
  let repeat = false;
  let repeatPicked = false;

  const tempo = el('input', { type: 'number', id: 'log-tempo', className: 'tempo', inputMode: 'numeric', min: 30, max: 260, value: bpm });
  const note = el('textarea', { id: 'log-note', rows: 2, maxLength: 500 });
  const problem = el('p', { role: 'alert' });
  const nextTime = el('div');

  const drawNextTime = () => nextTime.replaceChildren(choices({
    legend: 'Next time', name: 'log-repeat', value: repeat,
    options: [[false, 'Move on'], [true, 'Play it again']],
    onPick: (value) => { repeat = value; repeatPicked = true; },
  }));

  const form = el('form', { method: 'dialog' },
    el('h2', {}, 'Log this session'),
    el('p', { className: 'muted' }, lesson.title),
    choices({
      legend: 'How did it feel?', name: 'log-feel', value: feel,
      options: [[1, 'Rough'], [2, 'OK'], [3, 'Good']],
      onPick: (value) => {
        feel = value;
        // A rough session suggests another go, unless you've already chosen.
        if (!repeatPicked) { repeat = value === 1; drawNextTime(); }
      },
    }),
    // A review is a revisit, so there is nothing to repeat: the path carries on.
    ...(review ? [] : [el('p', { className: 'done-when' }, el('strong', {}, 'Done when: '), lesson.done), nextTime]),
    el('label', { htmlFor: 'log-tempo' }, 'Best clean tempo on the drill (BPM)'), tempo,
    el('label', { htmlFor: 'log-note' }, 'Note (optional)'), note,
    problem,
    el('div', { className: 'row' },
      el('button', { type: 'submit', className: 'primary' }, 'Save session'),
      el('button', { type: 'button', onclick: () => dialog.close() }, 'Not yet')));
  drawNextTime();

  const dialog = el('dialog', { ariaLabel: 'Log this session' }, form);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    const now = new Date();
    try {
      await save({ sessions: [{
        id: crypto.randomUUID(),
        ts: now.getTime(),
        day: dayOf(now),
        lesson: lesson.id,
        title: lesson.title,
        bpm: tempo.valueAsNumber || null,
        feel,
        note: note.value.trim(),
        review,
        repeat: !review && repeat,
      }] });
    } catch (error) {
      console.error(error);
      problem.textContent = 'Could not save this session. Your device may be out of space.';
      submit.disabled = false;
      return;
    }
    dialog.close();
    onSaved();
  });
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
