import { el } from './dom.js';
import { VIEWS, viewFromHash } from './router.js';
import { startUpdates } from './updates.js';
import * as today from './views/today.js';
import * as jam from './views/jam.js';
import * as notes from './views/notes.js';
import * as log from './views/log.js';
import * as library from './views/library.js';

const views = { today, jam, notes, log, library };

async function route() {
  const current = viewFromHash(location.hash);
  for (const name of VIEWS) {
    const link = document.getElementById(`nav-${name}`);
    document.getElementById(`view-${name}`).hidden = name !== current;
    if (name === current) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
      views[name].leave?.();
    }
  }
  // On a tablet in landscape only `main` scrolls. Elsewhere it's the whole page.
  scrollTo(0, 0);
  document.querySelector('main').scrollTop = 0;
  const section = document.getElementById(`view-${current}`);
  try {
    await views[current].render(section);
  } catch (error) {
    console.error(error);
    section.replaceChildren(el('p', { className: 'panel' }, 'Could not open your saved progress. Private browsing or full storage can cause this.'));
  }
}

addEventListener('hashchange', route);
route();

startUpdates(document.getElementById('update')).catch(console.error);
// Ask the browser not to clear saved progress when the device runs low on space.
navigator.storage?.persist?.().catch(() => {});
