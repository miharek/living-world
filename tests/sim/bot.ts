import { GATHER } from '../../src/balance';
import { apply, type Action } from '../../src/sim/actions';
import { BUILDINGS, canBuild, type BuildingId } from '../../src/sim/buildings';
import { advance, caps, helpers } from '../../src/sim/economy';
import { cannotExplore, exploreCost } from '../../src/sim/explore';
import { findHere } from '../../src/sim/finds';
import { unlocked } from '../../src/sim/insights';
import { newWorld, RESOURCES, type Resource, type State } from '../../src/sim/state';
import { AROUND, frontier, key, revealed, terrain } from '../../src/sim/world';

/** Seconds of play between two moves. */
export const MOVE_SECONDS = 2;
/** The bot stops exploring after this many reveals. */
const EXPLORE_LIMIT = 14;

/** What the bot builds, in order, once it can; it adds homes and storage as it goes. */
const PLAN: BuildingId[] = [
  'woodcutter',
  'dock',
  'quarry',
  'camp',
  'dock',
  'farm',
  'woodcutter',
  'farm',
  'farm',
  'quarry',
  'camp',
  'sawmill',
  'stilt-house',
  'lantern',
  'stone-house',
  'sawmill',
  'smokehouse',
  'granary',
  'harbour',
  'lighthouse',
  'long-hall',
  'tower',
];

/** Unsearched finds on explored land, worked out again only when land or finds change. */
let findCache = { key: '', finds: [] as [number, number][] };
function findsOf(state: State, tiles: [number, number][]) {
  const id = `${state.seed}:${state.reveals.length}:${state.found.length}`;
  if (findCache.key !== id)
    findCache = { key: id, finds: tiles.filter(([x, y]) => findHere(state, x, y)) };
  return findCache.finds;
}

function tilesOf(state: State) {
  const land = revealed(state);
  return {
    land,
    tiles: [...land].map((k) => k.split(',').map(Number) as [number, number]),
  };
}

/** The moves that would make progress now. An empty list means the player is stuck. */
export function usefulMoves(state: State, wants: BuildingId[]): Action[] {
  const { land, tiles } = tilesOf(state);
  const cap = caps(state);
  const moves: Action[] = [];
  const taken = new Set(state.buildings.map((b) => key(b.x, b.y)));
  for (const building of wants) {
    if (!unlocked(state, building)) continue;
    const plain = BUILDINGS[building].needsNearby ? 0 : 1;
    const special = (x: number, y: number) =>
      AROUND.filter(([dx, dy]) => terrain(state, x + dx, y + dy) !== 'grass').length * plain;
    const free = tiles
      .filter(([x, y]) => canBuild(state, building, x, y, land) === null)
      .sort((a, b) => special(...a) - special(...b) || Math.hypot(...a) - Math.hypot(...b))[0];
    if (free) moves.push({ type: 'build', building, x: free[0], y: free[1] });
  }
  // A simple player explores now and then, not everywhere.
  const edge = (state.reveals.length > EXPLORE_LIMIT ? [] : frontier(state, land))
    .filter(([x, y]) => cannotExplore(state, x, y) === null)
    .sort(
      (a, b) => exploreCost(...a) - exploreCost(...b) || Math.hypot(...a) - Math.hypot(...b),
    )[0];
  if (edge) moves.push({ type: 'explore', x: edge[0], y: edge[1] });
  // Any find in reach is worth a tap.
  for (const [x, y] of findsOf(state, tiles)) moves.push({ type: 'search', x, y });
  for (const [x, y] of tiles) {
    const gives = GATHER[terrain(state, x, y) as keyof typeof GATHER] as
      Partial<Record<Resource, number>> | undefined;
    if (!gives || taken.has(key(x, y))) continue;
    if (Object.keys(gives).some((res) => state.resources[res as Resource] < cap))
      moves.push({ type: 'gather', x, y });
  }
  return moves;
}

/** What the bot wants to build next: a home when helpers run out, storage when full, the plan. */
function wants(state: State): BuildingId[] {
  const count = (id: BuildingId) => state.buildings.filter((b) => b.type === id).length;
  const next = PLAN.find(
    (id, i) => PLAN.slice(0, i + 1).filter((p) => p === id).length > count(id),
  );
  const list: BuildingId[] = [];
  const crew = helpers(state);
  if (next && BUILDINGS[next].workers > crew.total - crew.used)
    list.push(unlocked(state, 'stone-house') ? 'stone-house' : 'hut');
  const full = RESOURCES.some((res) => state.resources[res] >= caps(state) - 10);
  if (full && count('storehouse') < 3) list.push('storehouse');
  if (next) list.push(next);
  return list;
}

/**
 * Plays a world for `minutes` of active play, one move every 2 seconds, and reports when each
 * insight came and whether the player was ever stuck.
 */
export function play(seed: number, minutes: number) {
  let state = newWorld(seed);
  const found: Record<string, number> = {};
  let stuckAt: number | null = null;
  for (let step = 0; step * MOVE_SECONDS < minutes * 60; step++) {
    const want = wants(state);
    const moves = usefulMoves(state, want);
    if (!moves.length) {
      // Nothing it wants is possible; it is stuck only if nothing at all is. A stuck state
      // lasts, so looking every 30 seconds of play is enough and keeps the bot fast.
      if (step % 15 === 0 && !usefulMoves(state, Object.keys(BUILDINGS) as BuildingId[]).length)
        stuckAt ??= step * MOVE_SECONDS;
      state = advance(state, MOVE_SECONDS);
      continue;
    }
    const build = moves.find((m) => m.type === 'build' && want.includes(m.building));
    const explore = moves.find((m) => m.type === 'explore');
    const cost = want.length ? BUILDINGS[want[0]!].cost : {};
    const short = (Object.keys(cost) as Resource[]).find(
      (res) => state.resources[res] < (cost[res] ?? 0),
    );
    const gather =
      moves.find(
        (m) =>
          m.type === 'gather' &&
          short &&
          short in (GATHER[terrain(state, m.x, m.y) as keyof typeof GATHER] ?? {}),
      ) ?? moves.find((m) => m.type === 'gather');
    const move = build ?? explore ?? gather ?? moves[0]!;
    const result = apply(state, move);
    if (result.ok) state = result.state;
    state = advance(state, MOVE_SECONDS);
    for (const id of state.insights) found[id] ??= (step + 1) * MOVE_SECONDS;
  }
  return { state, found, stuckAt };
}
