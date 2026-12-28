// The box behind the cog: sliders for the band's sound, heard as you move them.

import { choices } from './choices.js';
import { el } from './dom.js';
import { getSettings, save } from './storage.js';
import { BAND_DEFAULTS, BAND_GROUPS, bandPresets, bandSound } from '../tools/band-settings.js';
import { soundDelay, soundGaps } from '../tools/sound.js';

/** `player` is the metronome panel. */
export async function openBandSettings(player) {
  const all = await getSettings();
  const settings = bandSound(all);
  const presets = bandPresets(all);
  let preset = all.bandPreset ?? 0; // the one last loaded or saved
  let saving = false; // waiting to hear which preset to save to
  // A lesson step may only have the pulse or drums, so play everything while this is open.
  player.tryOut(true);

  const problem = el('p', { role: 'alert' });
  const hear = () => player.metronome.tune({ ...settings });
  const keep = () => save({ settings: { ...settings, bandPreset: preset, bandPresets: presets } }).then(() => { problem.textContent = ''; }, (error) => {
    console.error(error);
    problem.textContent = 'Could not save these settings. Your device may be out of space.';
  });

  function control({ key, label, low, high, options }) {
    if (options) {
      return el('div', { className: 'setting' }, el('span', {}, label), choices({
        legend: label, name: key, value: settings[key], options: options.map((name, i) => [i, name]),
        onPick: (value) => { settings[key] = value; hear(); keep(); drawPresets(); },
      }));
    }
    const input = el('input', { type: 'range', id: `band-${key}`, min: 0, max: 100, value: settings[key] });
    input.addEventListener('input', () => { settings[key] = input.valueAsNumber; hear(); drawPresets(); });
    input.addEventListener('change', keep);
    return el('div', { className: 'setting' }, el('label', { htmlFor: input.id }, label),
      el('div', { className: 'slider' }, el('span', { className: 'muted' }, low), input, el('span', { className: 'muted' }, high)));
  }

  const groups = el('div', { className: 'band-groups' });
  const draw = () => groups.replaceChildren(...BAND_GROUPS.map(({ name, items }) => (
    el('section', { ariaLabel: name }, el('h3', {}, name), ...items.map(control)))));
  draw();

  function change(sound) {
    Object.assign(settings, sound);
    draw();
    hear();
  }
  function choosePreset(i) {
    if (saving) presets[i] = { ...settings };
    else change(presets[i]);
    const message = saving ? `Saved to ${i + 1}` : '';
    preset = i;
    saving = false;
    keep();
    drawPresets(message);
  }
  const presetButtons = presets.map((_, i) => el('button', { type: 'button', onclick: () => choosePreset(i) }, i + 1));
  const saveButton = el('button', { type: 'button', className: 'save', onclick: () => { saving = !saving; drawPresets(); } });
  const presetNote = el('span', { className: 'muted', role: 'status' });
  function drawPresets(message = '') {
    const changed = Object.keys(settings).some((key) => settings[key] !== presets[preset][key]);
    presetButtons.forEach((button, i) => {
      button.classList.toggle('primary', !saving && i === preset);
      button.ariaPressed = i === preset;
      button.ariaLabel = `${saving ? 'Save to preset' : 'Preset'} ${i + 1}`;
    });
    saveButton.textContent = saving ? 'Cancel' : 'Save';
    presetNote.textContent = saving ? 'Save to 1, 2 or 3?' : message || (changed ? 'Changed, not saved' : '');
  }
  drawPresets();

  // Whether the device is keeping up. A web page can't see the processor's load, but this is what it would lead to.
  const health = el('p', { className: 'muted' });
  function checkSound() {
    const gaps = soundGaps();
    health.textContent = [
      gaps === null ? '' : `Gaps: ${gaps}`,
      `Missed beats: ${player.metronome.missed}`,
      `Delay: ${Math.round(soundDelay() * 1000)} ms`,
    ].filter(Boolean).join(' · ');
  }
  checkSound();
  const checking = setInterval(checkSound, 500);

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
    onclick: () => { change(BAND_DEFAULTS); keep(); drawPresets(); },
  }, 'Reset to default');

  const dialog = el('dialog', { className: 'band-box', ariaLabel: 'Band settings' },
    el('form', { method: 'dialog' },
      el('div', { className: 'band-head' }, el('h2', {}, 'Band settings'),
        el('div', { className: 'row presets', role: 'group', ariaLabel: 'Presets' }, ...presetButtons, saveButton, presetNote)),
      groups, problem,
      el('div', { className: 'row' }, play, reset, el('button', { type: 'submit' }, 'Close'), health)));
  dialog.addEventListener('close', () => { clearInterval(checking); player.tryOut(false); dialog.remove(); });
  document.body.append(dialog);
  dialog.showModal();
}
