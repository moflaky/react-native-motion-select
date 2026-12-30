import type { Option } from './types';

/** The built-in search: ignores case and accents, and also looks in descriptions. */
export function matchesQuery(
  { label, description = '' }: Option<string | number>,
  query: string
) {
  return simplify(`${label} ${description}`).includes(simplify(query.trim()));
}

/** Lower case, without accents. */
export function simplify(text: string) {
  // NFD splits é into e and an accent, which is then dropped.
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
