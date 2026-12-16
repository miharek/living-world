import { FIND_CHANCE, FIND_GROWTH, FIND_MIN_DISTANCE, FINDS } from '../balance';
import { hash2 } from './hash';
import type { Resources } from './state';
import { key, natural, type Land, type Terrain } from './world';

export type FindId = keyof typeof FINDS;

/** What the player reads on the tile sheet. */
export const FIND_NAMES: Record<FindId, string> = {
  ruins: 'Old ruins',
  berries: 'A berry thicket',
  driftwood: 'Driftwood',
  cairn: 'A stone cairn',
};

const FIND_SALT = 0x2c1b3c6d;
const KIND_SALT = 0x7f4a7c15;
const KINDS = Object.keys(FINDS) as FindId[];

/** The find on a tile, from the seed alone, or null. Searched finds still count here. */
export function findAt(land: Land, x: number, y: number): FindId | null {
  if (Math.hypot(x, y) < FIND_MIN_DISTANCE) return null;
  if (hash2(land.seed ^ FIND_SALT, x, y) >= FIND_CHANCE) return null;
  // Where the find is fixed by the world as made, so clearing never moves one.
  const here = natural(land, x, y);
  const fits = KINDS.filter((k) => (FINDS[k].on as readonly Terrain[]).includes(here));
  if (!fits.length) return null;
  return fits[Math.floor(hash2(land.seed ^ KIND_SALT, x, y) * fits.length)]!;
}

/** A find not yet searched, or null. */
export function findHere(state: Land & { found: string[] }, x: number, y: number): FindId | null {
  const find = findAt(state, x, y);
  return find && !state.found.includes(key(x, y)) ? find : null;
}

/** What searching a find at (x, y) gives: more the farther it is from the start. */
export function findGifts(find: FindId, x: number, y: number): Partial<Resources> {
  const bonus = 1 + FIND_GROWTH * Math.max(0, Math.hypot(x, y) - FIND_MIN_DISTANCE);
  return Object.fromEntries(
    Object.entries(FINDS[find].gives).map(([res, n]) => [res, Math.round(n * bonus)]),
  );
}
