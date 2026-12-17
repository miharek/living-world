import {
  FIND_BOOST,
  FIND_BOOST_MAX,
  FIND_CHANCE,
  FIND_GROWTH,
  FIND_GROWTH_UNTIL,
  FIND_MIN_DISTANCE,
  FINDS,
  RARE_FIND,
  SITE_FIND,
} from '../balance';
import { hash2 } from './hash';
import type { Placed, Resource, Resources } from './state';
import { key, natural, type Land, type Terrain } from './world';

export type FindId = keyof typeof FINDS;

/** What the player reads on the tile sheet. */
export const FIND_NAMES: Record<FindId, string> = {
  ruins: 'Old ruins',
  berries: 'A berry thicket',
  driftwood: 'Driftwood',
  cairn: 'A stone cairn',
  stones: 'A ring of standing stones',
  spring: 'A clear spring',
};

const FIND_SALT = 0x2c1b3c6d;
const KIND_SALT = 0x7f4a7c15;
const RARE_SALT = 0x5bd1e995;
const SITE_SALT = 0x1b873593;
const KINDS = (Object.keys(FINDS) as FindId[]).filter(
  (k) => k !== RARE_FIND.kind && k !== SITE_FIND.kind,
);

/** The find on a tile, from the seed alone, or null. Searched finds still count here. */
export function findAt(land: Land, x: number, y: number): FindId | null {
  const far = Math.hypot(x, y);
  if (far < FIND_MIN_DISTANCE) return null;
  // Where the find is fixed by the world as made, so clearing never moves one.
  const here = natural(land, x, y);
  if (hash2(land.seed ^ FIND_SALT, x, y) >= FIND_CHANCE) {
    const rare = far >= RARE_FIND.distance && here !== 'water';
    if (rare && hash2(land.seed ^ RARE_SALT, x, y) < RARE_FIND.chance) return RARE_FIND.kind;
    // Checked after the stones, so every find that was already there stays as it was.
    const site = far >= SITE_FIND.distance && here === 'grass';
    return site && hash2(land.seed ^ SITE_SALT, x, y) < SITE_FIND.chance ? SITE_FIND.kind : null;
  }
  const fits = KINDS.filter((k) => (FINDS[k].on as readonly Terrain[]).includes(here));
  if (!fits.length) return null;
  return fits[Math.floor(hash2(land.seed ^ KIND_SALT, x, y) * fits.length)]!;
}

/**
 * The lasting bonus from every find searched: 3% for each find that gave a resource
 * (SPEC section 14a). It follows from the save's list of searched tiles.
 */
export function findBonus(state: Land & { found: string[] }): Partial<Record<Resource, number>> {
  const count: Partial<Record<Resource, number>> = {};
  for (const tile of state.found) {
    const [x, y] = tile.split(',').map(Number) as [number, number];
    const find = findAt(state, x, y);
    if (!find) continue;
    for (const res of Object.keys(FINDS[find].gives) as Resource[])
      count[res] = (count[res] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(count).map(([res, n]) => [res, lastingBonus(n)]));
}

/** The lasting bonus of `n` finds for one resource: each adds a little less, up to the max. */
export function lastingBonus(n: number): number {
  const total = FIND_BOOST_MAX * (1 - (1 - FIND_BOOST / FIND_BOOST_MAX) ** n);
  return Math.round(total * 1e6) / 1e6;
}

/** A find not yet searched, or null. */
export function findHere(state: Land & { found: string[] }, x: number, y: number): FindId | null {
  const find = findAt(state, x, y);
  return find && !state.found.includes(key(x, y)) ? find : null;
}

/** What searching a find at (x, y) gives: more the farther it is from the start. */
export function findGifts(find: FindId, x: number, y: number): Partial<Resources> {
  const far = Math.min(Math.hypot(x, y), FIND_GROWTH_UNTIL);
  const bonus = 1 + FIND_GROWTH * Math.max(0, far - FIND_MIN_DISTANCE);
  return Object.fromEntries(
    Object.entries(FINDS[find].gives).map(([res, n]) => [res, Math.round(n * bonus)]),
  );
}

/** A searched far site lets its building make more on that very tile: a farm on a spring. */
export function siteBoost(state: Land & { found: string[] }, b: Placed): number {
  return b.type === SITE_FIND.building &&
    state.found.includes(key(b.x, b.y)) &&
    findAt(state, b.x, b.y) === SITE_FIND.kind
    ? SITE_FIND.factor
    : 1;
}
