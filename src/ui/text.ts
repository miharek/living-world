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

/** A number with at most one decimal: 8, 7.5. */
export const num = (n: number) => String(Math.round(n * 10) / 10);
