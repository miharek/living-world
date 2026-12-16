import type { Resource } from '../sim/state';

export const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** "10 wood, 5 stone" */
export const amounts = (list: Partial<Record<Resource, number | string>>) =>
  Object.entries(list)
    .map(([res, n]) => `${n} ${res}`)
    .join(', ');

/** "2 h 13 min", "45 min", "under a minute" */
export function duration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'Under a minute';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** "wood", "wood and stone", "wood, stone and food" */
export function listOf(words: string[]): string {
  return words.length < 2
    ? (words[0] ?? '')
    : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
}

/** A number with at most one decimal: 8, 7.5. */
export const num = (n: number) => String(Math.round(n * 10) / 10);

/** A whole amount that fits the resource bar: 950, then 1.2k, 12k. */
export const short = (n: number) =>
  n < 1000
    ? String(n)
    : n < 10000
      ? `${num(Math.floor(n / 100) / 10)}k`
      : `${Math.floor(n / 1000)}k`;

/** What a new season brings, said when it comes (SPEC section 13a). */
export const SEASON_NEWS = {
  spring: 'Spring has come. The fields wake up.',
  summer: 'Summer has come. Farms grow more.',
  autumn: 'Autumn has come. Store food for the winter.',
  winter: 'Winter has come. Farms and docks make less.',
} as const;
