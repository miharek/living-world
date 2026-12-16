import { apply, type Action } from '../../src/sim/actions';
import { BUILDINGS, type BuildingId } from '../../src/sim/buildings';
import { newWorld, type State } from '../../src/sim/state';
import { AROUND, disc, terrain, type Terrain } from '../../src/sim/world';

/** A world with plenty revealed and plenty of everything, for testing rules in isolation. */
export function rich(seed = 1, amount = 1000): State {
  return {
    ...newWorld(seed),
    reveals: [[0, 0, 25]],
    resources: { wood: amount, stone: amount, food: amount, supplies: amount },
  };
}

/** Whether any of the 8 tiles around (x, y) has this terrain. */
export function near(state: State, x: number, y: number, kind: Terrain): boolean {
  return AROUND.some(([dx, dy]) => terrain(state, x + dx, y + dy) === kind);
}

/** The first empty revealed tile, scanning outward from the start, that passes `test`. */
export function spot(state: State, test: (x: number, y: number, t: Terrain) => boolean) {
  const taken = new Set(state.buildings.map((b) => `${b.x},${b.y}`));
  for (const [x, y] of disc(0, 0, 24)) {
    if (!taken.has(`${x},${y}`) && test(x, y, terrain(state, x, y))) return { x, y };
  }
  throw new Error('No tile in reach passes the test');
}

/** Applies a move that must succeed. */
export function must(state: State, action: Action): State {
  const result = apply(state, action);
  if (!result.ok) throw new Error(`${action.type} failed: ${result.reason}`);
  return result.state;
}

/** Builds `building` on the first tile where its placement and nearby rules hold. */
export function place(state: State, building: BuildingId): State {
  const def = BUILDINGS[building];
  const at = spot(
    state,
    (x, y, t) =>
      (def.placedOn as readonly Terrain[]).includes(t) &&
      (!def.needsNearby || near(state, x, y, def.needsNearby)),
  );
  return must(state, { type: 'build', building, ...at });
}
