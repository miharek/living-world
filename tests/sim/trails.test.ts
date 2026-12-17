import { describe, expect, it } from 'vitest';
import { TRAIL } from '../../src/balance';
import { findAt, sightAt, trailEdges, trailFrom, trails } from '../../src/sim/finds';
import { newWorld, type State } from '../../src/sim/state';
import { disc, frontier, key, revealed } from '../../src/sim/world';

// docs/LOOP.md, cycle 3 (Explore): old places that point the way to farther ones.
const pointers = (s: State) =>
  disc(0, 0, 30).filter(([x, y]) =>
    (TRAIL.kinds as readonly string[]).includes(findAt(s, x, y) ?? ''),
  );

describe('trails', () => {
  it('lead from ruins, cairns and standing stones outward to a sight', () => {
    let led = 0;
    let all = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = newWorld(seed);
      for (const [x, y] of pointers(s)) {
        all++;
        const to = trailFrom(s, x, y);
        if (!to) continue;
        led++;
        const far = Math.hypot(to.x - x, to.y - y);
        expect(far).toBeGreaterThanOrEqual(TRAIL.from);
        expect(far).toBeLessThanOrEqual(TRAIL.to + 1);
        expect(Math.hypot(to.x, to.y)).toBeGreaterThan(Math.hypot(x, y));
        expect(sightAt(s, to.x, to.y)).toBe(to.kind);
      }
    }
    // Nearly every such place has somewhere to point.
    expect(all).toBeGreaterThan(20);
    expect(led / all).toBeGreaterThan(0.8);
  });

  it('come from the seed alone, and nothing else leads anywhere', () => {
    const s = newWorld(3);
    const [x, y] = pointers(s)[0]!;
    const searched: State = { ...newWorld(3), found: ['1,1'] };
    expect(trailFrom(s, x, y)).toEqual(trailFrom(searched, x, y));
    const other = disc(0, 0, 30).find(([a, b]) => findAt(s, a, b) === 'berries')!;
    expect(trailFrom(s, other[0], other[1])).toBeNull();
  });

  it('show the way only once the place is looked at, and until its land is explored', () => {
    const s = newWorld(1);
    const [x, y] = pointers(s).find(([a, b]) => trailFrom(s, a, b))!;
    const to = trailFrom(s, x, y)!;
    expect(trails(s)).toEqual([]);
    const looked: State = { ...s, found: [key(x, y)] };
    expect(trails(looked)).toEqual([{ from: { x, y }, ...to }]);
    const reached: State = { ...looked, reveals: [...looked.reveals, [to.x, to.y, 1]] };
    expect(revealed(reached).has(key(to.x, to.y))).toBe(true);
    expect(trails(reached)).toEqual([]);
  });

  it('are marked where the explored edge comes nearest their end, or at the end on the edge', () => {
    const s = newWorld(1);
    const [x, y] = pointers(s).find(([a, b]) => trailFrom(s, a, b))!;
    const looked: State = { ...s, found: [key(x, y)] };
    const to = trailFrom(s, x, y)!;
    const [edge] = trailEdges(looked);
    const rim = frontier(looked);
    expect(rim.some(([a, b]) => a === edge!.x && b === edge!.y)).toBe(true);
    const gap = (a: number, b: number) => Math.hypot(a - to.x, b - to.y);
    expect(Math.min(...rim.map(([a, b]) => gap(a, b)))).toBe(gap(edge!.x, edge!.y));
    // Explored right up to it: the end itself is on the edge.
    const near: State = { ...looked, reveals: [...looked.reveals, [to.x - 1, to.y, 0]] };
    expect(trailEdges(near)[0]).toMatchObject({ x: to.x, y: to.y });
  });
});
