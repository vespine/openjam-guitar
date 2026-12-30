import { el } from '../dom.js';
import { fingerings, strumRow } from '../lesson-parts.js';
import { lessonNeck, lessonTab, loadModules } from '../lessons.js';
import { drillSteps, minutes } from '../steps.js';
import { chooseLesson } from './today.js';
import { centreOn, fretboard } from '../../tools/fretboard.js';
import { tabBlock } from '../../tools/tab.js';

let openId; // the lesson being shown, kept while the app is open

export async function render(section) {
  const modules = await loadModules();
  const lessons = modules.flatMap((module) => module.units.flatMap((unit) => unit.lessons));
  const page = el('article', { className: 'lesson', tabIndex: -1 });
  const buttons = new Map();

  function show(lesson) {
    openId = lesson.id;
    for (const [id, button] of buttons) button.ariaCurrent = id === openId ? 'true' : null;
    const model = lessonNeck(lesson);
    const board = fretboard(model);
    page.replaceChildren(...lessonParts(lesson, model, board));
    centreOn(board, model.windows);
  }

  const list = el('div', { className: 'lesson-list' }, el('h2', {}, 'Library'));
  for (const module of modules) {
    list.append(el('h3', {}, module.title), el('p', { className: 'muted' }, module.summary));
    for (const unit of module.units) {
      const items = unit.lessons.map((lesson) => {
        const button = el('button', {
          type: 'button',
          onclick: () => {
            show(lesson);
            // On a phone the lesson is below the list, so go to it.
            page.scrollIntoView({ block: 'nearest' });
            page.focus({ preventScroll: true });
          },
        }, lesson.title);
        buttons.set(lesson.id, button);
        return el('li', {}, button);
      });
      list.append(el('h4', {}, unit.title), el('ol', {}, ...items));
    }
  }

  section.replaceChildren(el('div', { className: 'library' }, list, page));
  show(lessons.find((lesson) => lesson.id === openId) ?? lessons[0]);
}

function lessonParts(lesson, model, board) {
  const steps = (list) => el('ol', { className: 'steps' }, ...list.map(({ text, seconds, strum }) => el('li', {},
    text, el('span', { className: 'muted' }, ` (about ${minutes(seconds)})`), ...(strum ? [strumRow(strum)] : []))));
  const drill = drillSteps(lesson);
  const part = (name, minutes, ...content) => el('section', { className: 'panel' },
    el('h3', {}, name, el('span', { className: 'muted minutes' }, `${minutes} min`)), ...content);
  return [
    el('div', { className: 'lesson-head' }, el('h2', {}, lesson.title),
      el('button', { type: 'button', className: 'primary', onclick: () => chooseLesson(lesson.id) }, 'Practise this'),
      el('p', {}, lesson.intro)),
    el('div', { className: 'neck-area' }, el('h3', {}, model.caption), board),
    el('div', { className: 'lesson-columns' },
      el('div', {},
        part('Drill', 3, drill.length > 1 ? steps(drill) : el('p', {}, drill[0].text), el('p', { className: 'muted' }, `Start at ${lesson.drill.startBpm} BPM.`)),
        part('Focus', 5, steps(lesson.steps)),
        part('Apply', 2, el('p', {}, lesson.apply.text))),
      el('div', {},
        el('section', { className: 'panel tab-area' }, el('h3', {}, 'Tab'), tabBlock(lessonTab(lesson)), ...fingerings(lesson)),
        el('section', { className: 'panel' }, el('h3', {}, 'Done when'), el('p', {}, lesson.done)))),
  ];
}
