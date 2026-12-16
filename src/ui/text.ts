import type { Resource } from '../sim/state';

export const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** "10 wood, 5 stone" */
export const amounts = (list: Partial<Record<Resource, number>>) =>
  Object.entries(list)
    .map(([res, n]) => `${n} ${res}`)
    .join(', ');
