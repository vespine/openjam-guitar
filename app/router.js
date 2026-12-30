export const VIEWS = ['today', 'jam', 'notes', 'log', 'library'];

export function viewFromHash(hash) {
  const name = hash.slice(1);
  return VIEWS.includes(name) ? name : 'today';
}
