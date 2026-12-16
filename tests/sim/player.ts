import { GATHER } from '../../src/balance';
import { apply, type Action } from '../../src/sim/actions';
import { BUILDINGS, canBuild, type BuildingId } from '../../src/sim/buildings';
import { advance } from '../../src/sim/economy';
import { newWorld, type Resource, type State } from '../../src/sim/state';
import { AROUND, disc, key, revealed, terrain } from '../../src/sim/world';

/** The longest the player waits for one wish before it gives up on it: one game day. */
const WAIT_LIMIT = 480;

/**
 * A simple scripted player on explored land only. It builds down a wish list, tapping tiles to
 * gather whatever it lacks and waiting when every tile has been gathered today, and skips a
 * wish no tile can take. Tiles in `keep` stay empty.
 */
export function grow(seed: number, wishes: BuildingId[], keep: string[] = []) {
  let state: State = newWorld(seed);
  const moves: Action[] = [];
  const land = revealed(state);
  const tiles = disc(0, 0, 40).filter(([x, y]) => land.has(key(x, y)) && !keep.includes(key(x, y)));
  const move = (action: Action) => {
    const result = apply(state, action);
    if (!result.ok) throw new Error(`${action.type}: ${result.reason}`);
    state = result.state;
    moves.push(action);
  };
  // A tile that gives `res` and has not been gathered today.
  const source = (res: Resource) =>
    tiles.find(
      ([x, y]) =>
        (GATHER as Record<string, object>)[terrain(state, x, y)] &&
        res in GATHER[terrain(state, x, y) as keyof typeof GATHER] &&
        apply(state, { type: 'gather', x, y }).ok,
    );

  const special = (x: number, y: number) =>
    AROUND.filter(([dx, dy]) =>
      ['forest', 'water', 'rock'].includes(terrain(state, x + dx, y + dy)),
    ).length;
  let waitedFrom: number;
  for (const building of wishes) {
    waitedFrom = state.time;
    const plain = BUILDINGS[building].needsNearby ? 0 : 1;
    for (;;) {
      const reasons = tiles.map(([x, y]) => ({ x, y, why: canBuild(state, building, x, y, land) }));
      // Keep tiles beside forest, water and rock for the buildings that need them.
      const free = reasons
        .filter((r) => r.why === null)
        .sort((a, b) => special(a.x, a.y) * plain - special(b.x, b.y) * plain)[0];
      if (free) {
        move({ type: 'build', building, x: free.x, y: free.y });
        break;
      }
      const short = reasons.find((r) => r.why?.startsWith('Not enough '))?.why?.slice(11);
      if (!short) break;
      const at = source(short as Resource);
      // Every tile has been gathered today: wait for buildings to make it, at most a day.
      if (!at) {
        if (state.time - waitedFrom > WAIT_LIMIT) break;
        state = advance(state, 30);
        continue;
      }
      waitedFrom = state.time;
      move({ type: 'gather', x: at[0], y: at[1] });
    }
  }
  return { state, moves };
}
