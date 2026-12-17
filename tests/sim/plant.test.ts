import { describe, expect, it } from 'vitest';
import { CLEAR, PLANT } from '../../src/balance';
import { apply, cannotPlant } from '../../src/sim/actions';
import { canBuild } from '../../src/sim/buildings';
import { advance } from '../../src/sim/economy';
import { findHere } from '../../src/sim/finds';
import { newWorld, type State } from '../../src/sim/state';
import { disc, key, revealed, revealedTiles, terrain } from '../../src/sim/world';
import { must, rich, spot } from './helpers';

// docs/LOOP.md, cycle 4 (Build, section 4b item 1): shaping the land by planting trees.
const grass = (s: State) =>
  spot(s, (x, y, t) => t === 'grass' && revealed(s).has(key(x, y)) && !findHere(s, x, y));

describe('planting trees', () => {
  it('turns grass into forest a day later, growing in between', () => {
    const s = rich();
    const at = grass(s);
    const planted = must(s, { type: 'plant', ...at });
    expect(planted.resources.food).toBe(s.resources.food - PLANT.cost.food);
    expect(planted.planted[key(at.x, at.y)]).toBe(s.time);
    expect(terrain(planted, at.x, at.y)).toBe('grass');
    const half = advance(planted, PLANT.grow / 2);
    expect(terrain(half, at.x, at.y)).toBe('grass');
    const tile = revealedTiles(half).find((t) => t.x === at.x && t.y === at.y)!;
    expect(tile.growth).toBeCloseTo(0.5, 2);
    const grown = advance(planted, PLANT.grow);
    expect(terrain(grown, at.x, at.y)).toBe('forest');
    expect(revealedTiles(grown).find((t) => t.x === at.x && t.y === at.y)!.growth).toBeUndefined();
  });

  it('is only for explored, empty grass, and says why not', () => {
    const s = rich();
    const at = grass(s);
    const sand = spot(s, (x, y, t) => t === 'sand' && revealed(s).has(key(x, y)));
    expect(cannotPlant(s, sand.x, sand.y)).toBe('Trees grow only on grass');
    const far = disc(0, 0, 40).find(([x, y]) => !revealed(s).has(key(x, y)))!;
    expect(cannotPlant(s, far[0], far[1])).toBe('Explore this land first');
    const built = must(s, { type: 'build', building: 'hut', ...at });
    expect(cannotPlant(built, at.x, at.y)).toBe('Something is built here');
    const planted = must(s, { type: 'plant', ...at });
    expect(cannotPlant(planted, at.x, at.y)).toBe('Young trees grow here already');
    const poor: State = { ...s, resources: { ...s.resources, food: 0 } };
    expect(cannotPlant(poor, at.x, at.y)).toBe('Waiting for food');
    expect(apply(poor, { type: 'plant', ...at }).ok).toBe(false);
  });

  it('keeps the young trees from being built over', () => {
    const s = rich();
    const at = grass(s);
    const planted = must(s, { type: 'plant', ...at });
    expect(canBuild(planted, 'hut', at.x, at.y)).toBe('Young trees grow here');
  });

  it('makes forest, which can be cleared again like any other', () => {
    const s: State = { ...rich(), cleared: [] };
    const at = grass(s);
    const grown = advance(must(s, { type: 'plant', ...at }), PLANT.grow);
    const empty: State = { ...grown, resources: { ...grown.resources, wood: 0 } };
    const cleared = must(empty, { type: 'clear', ...at });
    expect(terrain(cleared, at.x, at.y)).toBe('grass');
    expect(cleared.planted[key(at.x, at.y)]).toBeUndefined();
    expect(cleared.resources.wood).toBe(CLEAR.forest.gives.wood);
    // Natural grass needs no mark to stay grass.
    expect(cleared.cleared).toEqual([]);
  });

  it('starts a new world with nothing planted', () => {
    expect(newWorld(1).planted).toEqual({});
  });
});
