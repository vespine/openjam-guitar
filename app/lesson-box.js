// The box for picking another lesson without leaving Today.

import { el } from './dom.js';

/** `current` is the id of the lesson you're on, and `finished` a Set of ids. `onPick` gets the lesson, if you pick another. */
export function openLessonBox({ modules, current, finished, onPick }) {
  let picked;
  const button = (lesson) => el('button', {
    type: 'button',
    ariaCurrent: lesson.id === current ? 'true' : null,
    onclick: () => { picked = lesson; dialog.close(); },
  }, lesson.title, ...(finished.has(lesson.id) ? [el('span', { className: 'lesson-done', role: 'img', ariaLabel: 'finished' }, '✓')] : []));

  const list = modules.flatMap((module) => [
    ...(modules.length > 1 ? [el('h3', {}, module.title)] : []),
    ...module.units.map((unit) => el('section', { ariaLabel: unit.title },
      el('h4', {}, unit.title), el('div', { className: 'lesson-row' }, ...unit.lessons.map(button)))),
  ]);
  const dialog = el('dialog', { className: 'lesson-box', ariaLabel: 'Choose a lesson' },
    el('form', { method: 'dialog' },
      el('div', { className: 'edit-head' }, el('h2', {}, 'Choose a lesson'), el('button', { type: 'submit' }, 'Close')),
      el('div', { className: 'lesson-rows' }, ...list)));
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (picked && picked.id !== current) onPick(picked);
  });
  document.body.append(dialog);
  dialog.showModal();
  const now = dialog.querySelector('[aria-current]');
  now?.focus({ preventScroll: true });
  now?.scrollIntoView({ block: 'center' });
}
