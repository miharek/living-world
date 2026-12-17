import {
  BASE_CAP,
  BUILDING_NUMBERS,
  COST_GROWTH,
  PRODUCER_STORE_MINUTES,
  SURROUNDINGS,
} from '../balance';
import { RESOURCES, type Placed, type Resource, type State } from './state';
import { findHere } from './finds';
import { unlocked } from './insights';
import { AROUND, key, revealed, terrain, type Terrain } from './world';

/** Building type ids. They are written into saves and must never change meaning. */
export type BuildingId = keyof typeof BUILDING_NUMBERS;

interface Rules {
  name: string;
  placedOn: readonly Terrain[];
  /** What must be on one of the 8 tiles around, on explored land; land is anything but water. */
  needsNearby?: Terrain | 'land';
  /** A landmark: only one may stand in a world, and `news` is told when it is built. */
  unique?: true;
  news?: string;
}

const RULES: Record<BuildingId, Rules> = {
  hut: { name: 'Hut', placedOn: ['grass', 'sand'] },
  woodcutter: { name: 'Woodcutter', placedOn: ['grass', 'sand'], needsNearby: 'forest' },
  quarry: { name: 'Quarry', placedOn: ['grass', 'sand'], needsNearby: 'rock' },
  dock: { name: 'Fishing dock', placedOn: ['grass', 'sand'], needsNearby: 'water' },
  farm: { name: 'Farm', placedOn: ['grass'] },
  camp: { name: 'Explorer camp', placedOn: ['grass', 'sand'] },
  storehouse: { name: 'Storehouse', placedOn: ['grass', 'sand'] },
  'stilt-house': { name: 'Stilt house', placedOn: ['water'], needsNearby: 'land' },
  sawmill: { name: 'Sawmill', placedOn: ['grass', 'sand'], needsNearby: 'forest' },
  'stone-house': { name: 'Stone house', placedOn: ['grass', 'sand'] },
  mason: { name: "Mason's yard", placedOn: ['grass', 'sand'], needsNearby: 'rock' },
  orchard: { name: 'Orchard', placedOn: ['grass'], needsNearby: 'forest' },
  lantern: { name: 'Lantern', placedOn: ['grass', 'sand'] },
  smokehouse: { name: 'Smokehouse', placedOn: ['grass', 'sand'], needsNearby: 'water' },
  granary: { name: 'Granary', placedOn: ['grass', 'sand'] },
  harbour: { name: 'Harbour', placedOn: ['water'], needsNearby: 'land' },
  lighthouse: {
    name: 'Lighthouse',
    placedOn: ['grass', 'sand'],
    needsNearby: 'water',
    unique: true,
    news: 'The lighthouse is lit. Its light reaches far over the water.',
  },
  'long-hall': {
    name: 'Long hall',
    placedOn: ['grass', 'sand'],
    unique: true,
    news: 'The long hall stands. Your people gather there in the evenings.',
  },
  tower: {
    name: 'Stone tower',
    placedOn: ['grass', 'sand'],
    unique: true,
    news: 'The stone tower stands. It can be seen from far away.',
  },
};

export interface BuildingDef extends Rules {
  cost: Partial<Record<Resource, number>>;
  /** Helpers who live here. */
  homes: number;
  /** Helpers needed to work here. */
  workers: number;
  /** Production per minute while working. */
  produces: Partial<Record<Resource, number>>;
  /** Added to the cap of each resource named. Food keeps apart from the rest (Review 14). */
  storage: Partial<Record<Resource, number>>;
  /** Minutes more of every producer's own output the stores keep. */
  keeps: number;
  /** For a landmark: how much more the whole island makes of each, per level above the first. */
  raised: Partial<Record<Resource, number>>;
}

/** The buildings table: rules from here, numbers from balance.ts (SPEC section 11). */
export const BUILDINGS = Object.fromEntries(
  (Object.keys(RULES) as BuildingId[]).map((id) => [
    id,
    {
      homes: 0,
      workers: 0,
      produces: {},
      storage: {},
      keeps: 0,
      raised: {},
      ...BUILDING_NUMBERS[id],
      ...RULES[id],
    },
  ]),
) as Record<BuildingId, BuildingDef>;

/** Null if `type` can be built at (x, y), otherwise the one reason it cannot. */
export function canBuild(
  state: State,
  type: BuildingId,
  x: number,
  y: number,
  land = revealed(state),
): string | null {
  const def = BUILDINGS[type];
  if (!unlocked(state, type)) return 'Not discovered yet';
  if (def.unique && state.buildings.some((b) => b.type === type)) return 'Only one can be built';
  if (!land.has(key(x, y))) return 'Explore this land first';
  if (state.buildings.some((b) => b.x === x && b.y === y)) return 'Something is already built here';
  if (findHere(state, x, y)) return 'Search here first';
  const here = terrain(state, x, y);
  if (!def.placedOn.includes(here)) return `${def.name} can't be built on ${here}`;
  const needs = def.needsNearby;
  if (
    needs &&
    !AROUND.some(([dx, dy]) => {
      if (!land.has(key(x + dx, y + dy))) return false;
      const t = terrain(state, x + dx, y + dy);
      return needs === 'land' ? t !== 'water' : t === needs;
    })
  ) {
    return `Needs ${needs} next to it`;
  }
  const price = costOf(state, type);
  const short = RESOURCES.filter((res) => state.resources[res] < (price[res] ?? 0));
  // Of what is short, a cost the stores can never hold comes first: waiting won't fix it.
  const cap = caps(state);
  const big = short.find((res) => price[res]! > cap[res]);
  if (big) return `Needs room for ${price[big]} ${big}`;
  return short.length ? `Not enough ${short[0]}` : null;
}

/**
 * What the next building of this kind costs: its table cost, 15% more for each one of the
 * kind already standing, rounded (SPEC section 11). `standing` is for the refund on removal.
 */
export function costOf(
  state: State,
  type: BuildingId,
  standing = state.buildings.filter((b) => b.type === type).length,
): Partial<Record<Resource, number>> {
  return Object.fromEntries(
    Object.entries(BUILDINGS[type].cost).map(([res, n]) => [
      res,
      Math.round(n * COST_GROWTH ** standing),
    ]),
  );
}

/**
 * How much faster a building at (x, y) works for the terrain around it: 1, plus a step for
 * each explored tile of the terrain it needs beyond the first (SPEC section 12). A tile beside
 * several buildings that need it is shared: it counts 1/n for each (Review 16). A building not
 * yet standing at (x, y) counts as if it stood there, so the build card shows what it would get.
 */
export function surroundings(
  state: State,
  type: BuildingId,
  x: number,
  y: number,
  land: Set<string>,
): number {
  const needs = BUILDINGS[type].needsNearby;
  if (!needs || needs === 'land') return 1;
  const users = usersOf(state.buildings);
  let count = 0;
  for (const [dx, dy] of AROUND) {
    const tx = x + dx;
    const ty = y + dy;
    if (!land.has(key(tx, ty)) || terrain(state, tx, ty) !== needs) continue;
    // Others beside this tile that need the same terrain, and this building itself.
    let n = 1;
    for (const [ex, ey] of AROUND) {
      const other = users.get(key(tx + ex, ty + ey));
      if (other === needs && !(tx + ex === x && ty + ey === y)) n++;
    }
    count += 1 / n;
  }
  return 1 + SURROUNDINGS.step * Math.min(SURROUNDINGS.extra, Math.max(0, count - 1));
}

/** Where each standing building is, with the terrain it needs; kept per buildings list. */
const byPlace = new WeakMap<readonly Placed[], Map<string, Terrain | 'land' | undefined>>();
function usersOf(buildings: readonly Placed[]): Map<string, Terrain | 'land' | undefined> {
  let map = byPlace.get(buildings);
  if (!map) {
    map = new Map(buildings.map((b) => [key(b.x, b.y), BUILDINGS[b.type].needsNearby]));
    byPlace.set(buildings, map);
  }
  return map;
}

/** A landmark raised to level n does its table effect n times (homes, output, storage). */
export const level = (b: Placed) => b.level ?? 1;

/** The most of each resource the stores hold: the base cap plus every building's storage. */
export function caps(state: State): Record<Resource, number> {
  const cap = { wood: BASE_CAP, stone: BASE_CAP, food: BASE_CAP, supplies: BASE_CAP };
  const minutes = state.buildings.reduce(
    (m, b) => m + BUILDINGS[b.type].keeps * level(b),
    PRODUCER_STORE_MINUTES,
  );
  for (const b of state.buildings) {
    const def = BUILDINGS[b.type];
    for (const [res, n] of Object.entries(def.storage) as [Resource, number][])
      cap[res] += n * level(b);
    for (const [res, n] of Object.entries(def.produces) as [Resource, number][])
      if (res !== 'food') cap[res] += n * level(b) * minutes;
  }
  return cap;
}

/**
 * For each building in build order, whether it has the helpers it needs (SPEC section 12).
 * A resting building takes none, so they go to the next in line.
 */
export function staffed(state: State): boolean[] {
  let free = state.buildings.reduce((n, b) => n + BUILDINGS[b.type].homes * level(b), 0);
  return state.buildings.map((b) => {
    const need = BUILDINGS[b.type].workers;
    if (b.resting || need > free) return false;
    free -= need;
    return true;
  });
}

/** For each building, whether it needs a helper and has none. Resting is chosen, not idle. */
export function idle(state: State): boolean[] {
  const working = staffed(state);
  return state.buildings.map((b, i) => BUILDINGS[b.type].workers > 0 && !b.resting && !working[i]);
}
