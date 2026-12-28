export const VIEWS = ['today', 'neck', 'log', 'library'];

export function viewFromHash(hash) {
  const name = hash.slice(1);
  return VIEWS.includes(name) ? name : 'today';
}
