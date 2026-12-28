// The box behind the cog: sliders for the band's sound, heard as you move them.

import { choices } from './choices.js';
import { el } from './dom.js';
import { getSettings, save } from './storage.js';
import { BAND_DEFAULTS, BAND_GROUPS } from '../tools/band-settings.js';

/** `player` is the metronome panel. */
export async function openBandSettings(player) {
  const all = await getSettings();
  const settings = Object.fromEntries(Object.keys(BAND_DEFAULTS).map((key) => [key, all[key]]));
  // The pulse has none of these settings, so there would be nothing to hear.
  if (player.sound() === 'pulse') player.playBand();

  const problem = el('p', { role: 'alert' });
  const hear = () => player.metronome.tune({ ...settings });
  const keep = () => save({ settings }).then(() => { problem.textContent = ''; }, (error) => {
    console.error(error);
    problem.textContent = 'Could not save these settings. Your device may be out of space.';
  });

  function control({ key, label, low, high, options }) {
    if (options) {
      return el('div', { className: 'setting' }, el('span', {}, label), choices({
        legend: label, name: key, value: settings[key], options: options.map((name, i) => [i, name]),
        onPick: (value) => { settings[key] = value; hear(); keep(); },
      }));
    }
    const input = el('input', { type: 'range', id: `band-${key}`, min: 0, max: 100, value: settings[key] });
    input.addEventListener('input', () => { settings[key] = input.valueAsNumber; hear(); });
    input.addEventListener('change', keep);
    return el('div', { className: 'setting' }, el('label', { htmlFor: input.id }, label),
      el('div', { className: 'slider' }, el('span', { className: 'muted' }, low), input, el('span', { className: 'muted' }, high)));
  }

  const groups = el('div', { className: 'band-groups' });
  const draw = () => groups.replaceChildren(...BAND_GROUPS.map(({ name, items }) => (
    el('section', { ariaLabel: name }, el('h3', {}, name), ...items.map(control)))));
  draw();

  const play = el('button', {
    type: 'button',
    className: 'primary',
    onclick: () => {
      if (player.metronome.running) player.stop();
      else player.start();
      nameButton();
    },
  });
  const nameButton = () => { play.textContent = player.metronome.running ? 'Stop' : 'Start'; };
  nameButton();
  const reset = el('button', {
    type: 'button',
    onclick: () => { Object.assign(settings, BAND_DEFAULTS); draw(); hear(); keep(); },
  }, 'Reset to default');

  const dialog = el('dialog', { className: 'band-box', ariaLabel: 'Band settings' },
    el('form', { method: 'dialog' },
      el('h2', {}, 'Band settings'), groups, problem,
      el('div', { className: 'row' }, play, reset, el('button', { type: 'submit' }, 'Close'))));
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
