import { el } from '../dom.js';
import { makeBackup, parseBackup } from '../backup.js';
import { getSessions, getSettings, save } from '../storage.js';

const RECENT = 25;

export async function render(section, message = '') {
  const [sessions, settings] = await Promise.all([getSessions(), getSettings()]);
  const status = el('p', { className: 'muted', role: 'status' });
  section.replaceChildren(
    el('h2', {}, 'Log'),
    recentSessions(sessions),
    el('h2', {}, 'Settings'),
    weeklyTarget(settings, section),
    el('h2', {}, 'Backup'),
    el('p', { className: 'muted' }, 'Your progress is kept only on this device. Export a copy to keep it safe or move it to another device.'),
    backupButtons(section, status),
    status,
  );
  // Set after the status is on the page, so screen readers announce it.
  status.textContent = message;
}

function recentSessions(sessions) {
  if (!sessions.length) {
    return el('div', { className: 'panel' },
      el('h3', {}, 'No sessions yet'),
      el('p', { className: 'muted' }, 'Finished sessions will be listed here.'));
  }
  return el('div', { className: 'panel' },
    el('h3', {}, count(sessions.length)),
    el('ul', { className: 'sessions' }, ...sessions.slice(-RECENT).reverse().map(sessionItem)));
}

function sessionItem(session) {
  const details = [new Date(session.ts).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })];
  if (session.bpm) details.push(`${session.bpm} BPM`);
  if (session.feel) details.push(['Rough', 'OK', 'Good'][session.feel - 1]);
  const item = el('li', {},
    el('strong', {}, session.title || 'Practice session'),
    el('div', { className: 'muted' }, details.join(' · ')));
  if (session.note) item.append(el('div', {}, session.note));
  return item;
}

function weeklyTarget(settings, section) {
  const group = el('fieldset', {}, el('legend', { className: 'muted' }, 'Sessions per week to aim for'));
  const row = el('div', { className: 'row' });
  for (let n = 1; n <= 7; n++) {
    const input = el('input', { type: 'radio', name: 'weekly-target', value: n, checked: n === settings.weeklyTarget });
    input.addEventListener('change', async () => {
      try {
        await save({ settings: { weeklyTarget: n } });
      } catch {
        await render(section, 'Could not save that setting.');
      }
    });
    row.append(el('label', { className: 'choice' }, input, el('span', {}, String(n))));
  }
  group.append(row);
  return group;
}

function backupButtons(section, status) {
  const picker = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  picker.addEventListener('change', async () => {
    const [file] = picker.files;
    picker.value = '';
    if (!file) return;
    try {
      const backup = parseBackup(await file.text());
      await save(backup);
      await render(section, `Imported ${count(backup.sessions.length)}.`);
    } catch (error) {
      status.textContent = error.message;
    }
  });
  return el('div', { className: 'row' },
    el('button', {
      type: 'button',
      onclick: async () => {
        try {
          status.textContent = `Exported ${await exportBackup()}.`;
        } catch {
          status.textContent = 'Could not export your progress.';
        }
      },
    }, 'Export'),
    el('button', { type: 'button', onclick: () => picker.click() }, 'Import'),
    picker);
}

async function exportBackup() {
  const [sessions, settings] = await Promise.all([getSessions(), getSettings()]);
  const text = JSON.stringify(makeBackup({ sessions, settings }), null, 2);
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const now = new Date();
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  el('a', { href: url, download: `openjam-guitar-${day}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return count(sessions.length);
}

const count = (n) => `${n} session${n === 1 ? '' : 's'}`;
