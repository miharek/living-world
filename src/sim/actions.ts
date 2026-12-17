import { CLEAR, GATHER } from '../balance';
import { BUILDINGS, canBuild, costOf, type BuildingId } from './buildings';
import { addCapped, caps } from './economy';
import { cannotExplore, explore } from './explore';
import { findAt, findGifts, findHere } from './finds';
import { settle } from './progress';
import { clock } from './time';
import type { Resource, State } from './state';
import { AROUND, key, revealed, terrain } from './world';

/** A player move. Every change the player makes to the world is one of these. */
export type Action =
  | { type: 'build'; building: BuildingId; x: number; y: number }
  | { type: 'remove'; x: number; y: number }
  | { type: 'gather'; x: number; y: number }
  | { type: 'explore'; x: number; y: number }
  | { type: 'search'; x: number; y: number }
  | { type: 'clear'; x: number; y: number }
  | { type: 'rest'; x: number; y: number };

export type Result = { ok: true; state: State } | { ok: false; reason: string };

const fail = (reason: string): Result => ({ ok: false, reason });
const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** Applies a player move, returning the new state or one clear reason it cannot be done. */
export function apply(state: State, action: Action): Result {
  const result = move(state, action);
  return result.ok ? { ok: true, state: settle(result.state) } : result;
}

function move(state: State, action: Action): Result {
  switch (action.type) {
    case 'build':
      return build(state, action.building, action.x, action.y);
    case 'remove':
      return remove(state, action.x, action.y);
    case 'gather':
      return gather(state, action.x, action.y);
    case 'search':
      return search(state, action.x, action.y);
    case 'clear':
      return clear(state, action.x, action.y);
    case 'rest':
      return rest(state, action.x, action.y);
    case 'explore': {
      const reason = cannotExplore(state, action.x, action.y);
      return reason ? fail(reason) : { ok: true, state: explore(state, action.x, action.y) };
    }
  }
}

function build(state: State, type: BuildingId, x: number, y: number): Result {
  const reason = canBuild(state, type, x, y);
  if (reason) return fail(reason);
  const resources = { ...state.resources };
  for (const [res, n] of Object.entries(costOf(state, type))) resources[res as Resource] -= n;
  return {
    ok: true,
    state: { ...state, resources, buildings: [...state.buildings, { type, x, y }] },
  };
}

/**
 * Removes a building and refunds half of what the last of its kind cost, rounded down, even
 * past the cap.
 */
function remove(state: State, x: number, y: number): Result {
  const index = state.buildings.findIndex((b) => b.x === x && b.y === y);
  if (index < 0) return fail('Nothing is built here');
  const resources = { ...state.resources };
  const type = state.buildings[index]!.type;
  const cost = costOf(state, type, state.buildings.filter((b) => b.type === type).length - 1);
  for (const [res, n] of Object.entries(cost)) resources[res as Resource] += Math.floor(n / 2);
  const buildings = state.buildings.filter((_, i) => i !== index);
  return { ok: true, state: { ...state, resources, buildings } };
}

/** Rests a building, freeing its helpers, or sends it back to work (SPEC section 12). */
function rest(state: State, x: number, y: number): Result {
  const index = state.buildings.findIndex((b) => b.x === x && b.y === y);
  if (index < 0) return fail('Nothing is built here');
  const { resting, ...b } = state.buildings[index]!;
  if (!BUILDINGS[b.type].workers) return fail('Nobody works here');
  const buildings = state.buildings.map((old, i) =>
    i === index ? (resting ? b : { ...b, resting: true as const }) : old,
  );
  return { ok: true, state: { ...state, buildings } };
}

/** Searches a find once, for what it holds (SPEC section 14a). */
function search(state: State, x: number, y: number): Result {
  const reason = cannotSearch(state, x, y);
  if (reason) return fail(reason);
  const after = addCapped(state, findGifts(findAt(state, x, y)!, x, y));
  return { ok: true, state: { ...after, found: [...state.found, key(x, y)] } };
}

/** Null if (x, y) can be searched now, otherwise the one reason it cannot. */
export function cannotSearch(state: State, x: number, y: number): string | null {
  if (!revealed(state).has(key(x, y))) return 'Explore this land first';
  const find = findAt(state, x, y);
  if (!find) return 'Nothing to find here';
  if (state.found.includes(key(x, y))) return 'Already searched';
  // Never blocked by a full store: what does not fit is left behind, and the sheet says so first.
  return null;
}

/** What a find on (x, y) gives that a full store would leave behind, so the sheet can warn. */
export function leftBehind(state: State, x: number, y: number): Resource[] {
  const find = findAt(state, x, y);
  if (!find) return [];
  return (Object.keys(findGifts(find, x, y)) as Resource[]).filter(
    (res) => state.resources[res] >= caps(state)[res],
  );
}

/** Turns a forest or rock tile into grass, for its cost, giving what it held (SPEC 11a). */
function clear(state: State, x: number, y: number): Result {
  const reason = cannotClear(state, x, y);
  if (reason) return fail(reason);
  const { cost, gives } = CLEAR[terrain(state, x, y) as keyof typeof CLEAR];
  const paid = { ...state.resources };
  for (const [res, n] of Object.entries(cost) as [Resource, number][]) paid[res] -= n;
  const after = addCapped({ ...state, resources: paid }, gives);
  return { ok: true, state: { ...after, cleared: [...state.cleared, key(x, y)] } };
}

/** Null if (x, y) can be cleared now, otherwise the one reason it cannot. */
export function cannotClear(state: State, x: number, y: number): string | null {
  const land = revealed(state);
  if (!land.has(key(x, y))) return 'Explore this land first';
  const kind = terrain(state, x, y);
  if (kind !== 'forest' && kind !== 'rock') return 'Only forest and rock can be cleared';
  if (findHere(state, x, y)) return 'Search here first';
  // A building keeps the last tile of the kind it was placed beside.
  const needy = state.buildings.find((b) => {
    if (BUILDINGS[b.type].needsNearby !== kind) return false;
    if (Math.max(Math.abs(b.x - x), Math.abs(b.y - y)) !== 1) return false;
    return !AROUND.some(([dx, dy]) => {
      const [nx, ny] = [b.x + dx, b.y + dy];
      return (nx !== x || ny !== y) && land.has(key(nx, ny)) && terrain(state, nx, ny) === kind;
    });
  });
  if (needy) return `The ${BUILDINGS[needy.type].name.toLowerCase()} next to it needs this ${kind}`;
  const short = (Object.entries(CLEAR[kind].cost) as [Resource, number][]).find(
    ([res, n]) => state.resources[res] < n,
  );
  return short ? `Not enough ${short[0]}` : null;
}

function gather(state: State, x: number, y: number): Result {
  const reason = cannotGather(state, x, y);
  if (reason) return fail(reason);
  const { day } = clock(state);
  const today = state.gathered.day === day ? state.gathered.tiles : [];
  const gives = GATHER[terrain(state, x, y) as keyof typeof GATHER];
  return {
    ok: true,
    state: { ...addCapped(state, gives), gathered: { day, tiles: [...today, key(x, y)] } },
  };
}

/** Null if (x, y) can be gathered now, otherwise the one reason it cannot. */
export function cannotGather(state: State, x: number, y: number): string | null {
  if (!revealed(state).has(key(x, y))) return 'Explore this land first';
  if (state.buildings.some((b) => b.x === x && b.y === y)) return 'Something is built here';
  const gives: Partial<Record<Resource, number>> | undefined =
    GATHER[terrain(state, x, y) as keyof typeof GATHER];
  if (!gives) return 'Nothing to gather here';
  const full = (Object.keys(gives) as Resource[]).find(
    (res) => state.resources[res] >= caps(state)[res],
  );
  if (full) return `${capital(full)} storage is full`;
  // Each tile can be gathered once a day, so buildings, not tapping, carry the economy.
  const { tiles, day } = state.gathered;
  if (day === clock(state).day && tiles.includes(key(x, y))) return 'Already gathered today';
  return null;
}
