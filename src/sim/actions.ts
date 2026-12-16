import { GATHER } from '../balance';
import { BUILDINGS, canBuild, type BuildingId } from './buildings';
import { addCapped, caps } from './economy';
import { cannotExplore, explore } from './explore';
import { findAt, findGifts } from './finds';
import { settle } from './progress';
import type { Resource, State } from './state';
import { key, revealed, terrain } from './world';

/** A player move. Every change the player makes to the world is one of these. */
export type Action =
  | { type: 'build'; building: BuildingId; x: number; y: number }
  | { type: 'remove'; x: number; y: number }
  | { type: 'gather'; x: number; y: number }
  | { type: 'explore'; x: number; y: number }
  | { type: 'search'; x: number; y: number };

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
  for (const [res, n] of Object.entries(BUILDINGS[type].cost)) resources[res as Resource] -= n;
  return {
    ok: true,
    state: { ...state, resources, buildings: [...state.buildings, { type, x, y }] },
  };
}

/** Removes a building and refunds half its cost, rounded down, even past the cap. */
function remove(state: State, x: number, y: number): Result {
  const index = state.buildings.findIndex((b) => b.x === x && b.y === y);
  if (index < 0) return fail('Nothing is built here');
  const resources = { ...state.resources };
  const cost = BUILDINGS[state.buildings[index]!.type].cost;
  for (const [res, n] of Object.entries(cost)) resources[res as Resource] += Math.floor(n / 2);
  const buildings = state.buildings.filter((_, i) => i !== index);
  return { ok: true, state: { ...state, resources, buildings } };
}

/** One tap of gathering on a tile (SPEC section 13). */
/** Searches a find once, for what it holds (SPEC section 14a). */
function search(state: State, x: number, y: number): Result {
  if (!revealed(state).has(key(x, y))) return fail('Explore this land first');
  const find = findAt(state, x, y);
  if (!find) return fail('Nothing to find here');
  if (state.found.includes(key(x, y))) return fail('Already searched');
  // A find fills the store past its cap, so it is never wasted; the cap never takes it back.
  const resources = { ...state.resources };
  const produced = { ...state.produced };
  for (const [res, n] of Object.entries(findGifts(find, x, y)) as [Resource, number][]) {
    resources[res] += n;
    produced[res] += n;
  }
  return { ok: true, state: { ...state, resources, produced, found: [...state.found, key(x, y)] } };
}

function gather(state: State, x: number, y: number): Result {
  if (!revealed(state).has(key(x, y))) return fail('Explore this land first');
  if (state.buildings.some((b) => b.x === x && b.y === y)) return fail('Something is built here');
  const gives: Partial<Record<Resource, number>> | undefined =
    GATHER[terrain(state, x, y) as keyof typeof GATHER];
  if (!gives) return fail('Nothing to gather here');
  const full = (Object.keys(gives) as Resource[]).find(
    (res) => state.resources[res] >= caps(state),
  );
  if (full) return fail(`${capital(full)} storage is full`);
  return { ok: true, state: addCapped(state, gives) };
}
