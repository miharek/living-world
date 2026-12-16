import { START, TERRAIN } from '../balance';
import { hash2 } from './hash';
import { layered } from './noise';

export type Terrain = 'water' | 'sand' | 'grass' | 'forest' | 'rock';

export interface Tile {
  x: number;
  y: number;
  terrain: Terrain;
}

/** A reveal operation: every tile within `radius` of (x, y) becomes revealed land. */
export type Reveal = [x: number, y: number, radius: number];

/** The whole game state: one plain, serializable object. */
export interface State {
  seed: number;
  /** The start tile in noise coordinates. Game coordinate (0, 0) is this tile. */
  origin: { x: number; y: number };
  reveals: Reveal[];
}

const MOISTURE_SALT = 0x5bd1e995;
/** How far from the noise origin the start search looks before giving up. */
const SEARCH_LIMIT = 300;

/** Terrain at noise coordinates, a pure function of the seed (SPEC section 8). */
export function terrainAt(seed: number, x: number, y: number): Terrain {
  const e = layered(seed, x, y);
  if (e < TERRAIN.waterBelow) return 'water';
  if (e < TERRAIN.sandBelow) return 'sand';
  if (e > TERRAIN.rockAbove) return 'rock';
  return layered(seed + MOISTURE_SALT, x, y) > TERRAIN.forestMoistureAbove ? 'forest' : 'grass';
}

/** Terrain at game coordinates. */
export function terrain(state: State, x: number, y: number): Terrain {
  return terrainAt(state.seed, x + state.origin.x, y + state.origin.y);
}

/** Tiles within radius `r` of (x, y): a rounded disc, dx² + dy² <= r² + r. */
export function disc(x: number, y: number, r: number): [number, number][] {
  const tiles: [number, number][] = [];
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++)
      if (dx * dx + dy * dy <= r * r + r) tiles.push([x + dx, y + dy]);
  }
  return tiles;
}

export const key = (x: number, y: number) => `${x},${y}`;

/** A new world: start tile found, start area revealed. */
export function newWorld(seed: number): State {
  return { seed, origin: findStart(seed), reveals: [[0, 0, START.revealRadius]] };
}

/** Nearest grass tile to the noise origin with forest, water and rock close by (SPEC section 8). */
function findStart(seed: number): { x: number; y: number } {
  const cache = new Map<string, Terrain>();
  const at = (x: number, y: number) => {
    const k = key(x, y);
    let t = cache.get(k);
    if (!t) cache.set(k, (t = terrainAt(seed, x, y)));
    return t;
  };
  const count = (x: number, y: number, r: number, kind: Terrain) =>
    disc(x, y, r).filter(([tx, ty]) => at(tx, ty) === kind).length;

  for (let d = 0; d <= SEARCH_LIMIT; d++) {
    // The square ring at distance d, nearest tiles first.
    const ring: [number, number][] = [];
    for (let i = -d; i <= d; i++) ring.push([i, -d], [i, d], [-d, i], [d, i]);
    ring.sort(([ax, ay], [bx, by]) => ax * ax + ay * ay - (bx * bx + by * by));
    for (const [x, y] of ring) {
      if (
        at(x, y) === 'grass' &&
        count(x, y, START.nearRadius, 'forest') >= START.minForest &&
        count(x, y, START.nearRadius, 'water') >= START.minWater &&
        count(x, y, START.rockRadius, 'rock') >= START.minRock
      ) {
        return { x, y };
      }
    }
  }
  throw new Error(`No start tile within ${SEARCH_LIMIT} tiles for seed ${seed}`);
}

/** The set of revealed tiles, rebuilt from the reveal operations. Keys come from `key`. */
export function revealed(state: State): Set<string> {
  const tiles = new Set<string>();
  for (const [x, y, r] of state.reveals)
    for (const [tx, ty] of disc(x, y, r)) tiles.add(key(tx, ty));
  return tiles;
}

/** Unrevealed tiles with a revealed neighbour in one of the four main directions. */
export function frontier(state: State, land = revealed(state)): [number, number][] {
  const found = new Map<string, [number, number]>();
  for (const k of land) {
    const [x, y] = k.split(',').map(Number) as [number, number];
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ] as const) {
      const nk = key(nx, ny);
      if (!land.has(nk)) found.set(nk, [nx, ny]);
    }
  }
  return [...found.values()];
}

/** Revealed tiles with their terrain, for drawing. */
export function revealedTiles(state: State, land = revealed(state)): Tile[] {
  return [...land].map((k) => {
    const [x, y] = k.split(',').map(Number) as [number, number];
    return { x, y, terrain: terrain(state, x, y) };
  });
}

const FIRST = [
  'River',
  'Moss',
  'Heron',
  'Willow',
  'Fern',
  'Amber',
  'Thistle',
  'Lark',
  'Elder',
  'Hazel',
  'Cloud',
  'Bramble',
  'Otter',
  'Clover',
  'Wren',
  'Copper',
];
const LAST = [
  'bend',
  'ford',
  'reach',
  'mere',
  'vale',
  'hollow',
  'brook',
  'wick',
  'dale',
  'haven',
  'field',
  'shore',
  'combe',
  'holt',
  'stead',
  'gate',
];

/** World name from two word lists, fixed by the seed (SPEC section 8). */
export function worldName(seed: number): string {
  const pick = (list: string[], salt: number) =>
    list[Math.floor(hash2(seed, salt, 0) * list.length)]!;
  return pick(FIRST, 1) + pick(LAST, 2);
}
