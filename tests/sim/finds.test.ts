import { describe, expect, it } from 'vitest';
import { FIND_CHANCE, FIND_MIN_DISTANCE, FINDS } from '../../src/balance';
import { apply } from '../../src/sim/actions';
import { canBuild } from '../../src/sim/buildings';
import { findAt, findGifts } from '../../src/sim/finds';
import { newWorld, type State } from '../../src/sim/state';
import { disc, terrain } from '../../src/sim/world';
import { rich } from './helpers';

/** The world with everything within `radius` of the start explored. */
const opened = (state: State, radius = 30): State => ({ ...state, reveals: [[0, 0, radius]] });

/** Every find within `radius` of the start, nearest first. */
function findsNear(state: State, radius = 30) {
  return disc(0, 0, radius)
    .map(([x, y]) => ({ x, y, find: findAt(state, x, y) }))
    .filter((f) => f.find !== null)
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
}

describe('finds', () => {
  it('come from the seed: the same world always has the same finds', () => {
    const a = findsNear(newWorld(7));
    expect(findsNear(newWorld(7))).toEqual(a);
    expect(findsNear(newWorld(8))).not.toEqual(a);
  });

  it('lie only on their own terrain, never on water, and never near the start', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = newWorld(seed);
      for (const { x, y, find } of findsNear(s)) {
        expect(Math.hypot(x, y)).toBeGreaterThanOrEqual(FIND_MIN_DISTANCE);
        expect(FINDS[find!].on as readonly string[]).toContain(terrain(s, x, y));
      }
    }
  });

  it('are rare: about FIND_CHANCE of the land tiles far enough out', () => {
    let land = 0;
    let found = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const s = newWorld(seed);
      for (const [x, y] of disc(0, 0, 30)) {
        if (Math.hypot(x, y) < FIND_MIN_DISTANCE || terrain(s, x, y) === 'water') continue;
        land++;
        if (findAt(s, x, y)) found++;
      }
    }
    expect(found / land).toBeGreaterThan(FIND_CHANCE * 0.7);
    expect(found / land).toBeLessThan(FIND_CHANCE * 1.3);
  });

  it('give more the farther out they are', () => {
    const near = findGifts('ruins', 5, 0);
    const far = findGifts('ruins', 25, 0);
    expect(near.stone).toBeGreaterThanOrEqual(FINDS.ruins.gives.stone);
    expect(far.stone!).toBeGreaterThan(near.stone!);
    expect(Number.isInteger(far.stone)).toBe(true);
  });
});

describe('searching', () => {
  const world = opened(rich(3, 100));
  const first = findsNear(world)[0]!;

  it('gives what the find holds, once', () => {
    const result = apply(world, { type: 'search', x: first.x, y: first.y });
    if (!result.ok) throw new Error(result.reason);
    const gifts = findGifts(first.find!, first.x, first.y);
    for (const [res, n] of Object.entries(gifts))
      expect(result.state.resources[res as keyof typeof gifts]).toBe(100 + n);
    expect(result.state.found).toEqual([`${first.x},${first.y}`]);
    expect(apply(result.state, { type: 'search', x: first.x, y: first.y })).toEqual({
      ok: false,
      reason: 'Already searched',
    });
  });

  it('needs explored land with a find on it', () => {
    expect(apply(newWorld(3), { type: 'search', x: first.x, y: first.y })).toEqual({
      ok: false,
      reason: 'Explore this land first',
    });
    expect(apply(world, { type: 'search', x: 0, y: 0 })).toEqual({
      ok: false,
      reason: 'Nothing to find here',
    });
  });

  it('fills the store past its cap, so a find is never wasted', () => {
    const gifts = findGifts(first.find!, first.x, first.y);
    const res = Object.keys(gifts)[0] as keyof typeof gifts;
    const full = { ...world, resources: { ...world.resources, [res]: 150 } };
    const result = apply(full, { type: 'search', x: first.x, y: first.y });
    if (!result.ok) throw new Error(result.reason);
    expect(result.state.resources[res]).toBe(150 + gifts[res]!);
    expect(result.state.produced[res]).toBe(full.produced[res] + gifts[res]!);
  });

  it('comes before building: a find blocks the tile until it is searched', () => {
    const buildable = findsNear(world).find((f) => terrain(world, f.x, f.y) === 'grass')!;
    expect(canBuild(world, 'hut', buildable.x, buildable.y)).toBe('Search here first');
    const searched = apply(world, { type: 'search', x: buildable.x, y: buildable.y });
    if (!searched.ok) throw new Error(searched.reason);
    expect(canBuild(searched.state, 'hut', buildable.x, buildable.y)).toBeNull();
  });
});
