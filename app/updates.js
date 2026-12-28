// Offline support, and new versions that wait until the player says so.

export async function startUpdates(bar) {
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });

  let accepted = false;
  bar.querySelector('button').addEventListener('click', () => {
    accepted = true;
    registration.waiting?.postMessage('use-new-version');
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // This also happens on the first visit, and when another tab accepts an update.
    if (accepted) location.reload();
    else bar.hidden = true;
  });

  const offer = () => {
    if (registration.waiting && navigator.serviceWorker.controller) bar.hidden = false;
  };
  const watch = () => registration.installing?.addEventListener('statechange', offer);
  offer();
  watch();
  registration.addEventListener('updatefound', watch);

  // An installed app can stay open for days, so look again when it comes back.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) registration.update().catch(() => { /* offline: try next time */ });
  });
}
