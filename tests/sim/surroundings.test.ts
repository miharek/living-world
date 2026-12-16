import { describe, expect, it } from 'vitest';
import { surroundings } from '../../src/sim/buildings';
import { rates } from '../../src/sim/economy';
import { findHere } from '../../src/sim/finds';
import type { State } from '../../src/sim/state';
import { revealed } from '../../src/sim/world';
import { around, must, place, rich, spot } from './helpers';

/** A world with one hut, so one building gets a helper. */
const base = (): State => place(rich(), 'hut');

describe('surroundings (SPEC section 12)', () => {
  it('make a woodcutter 25% faster for each forest beyond the first, up to 75%', () => {
    const s = base();
    const land = revealed(s);
    for (const [count, factor] of [
      [1, 1],
      [2, 1.25],
      [3, 1.5],
      [4, 1.75],
      [6, 1.75],
    ] as const) {
      const at = spot(s, (x, y, t) => t === 'grass' && around(s, x, y, 'forest') === count);
      expect(surroundings(s, 'woodcutter', at.x, at.y, land), `${count} forests`).toBe(factor);
      const built = must(s, { type: 'build', building: 'woodcutter', ...at });
      expect(rates(built).wood, `${count} forests`).toBe(8 * factor);
    }
  });

  it('count only explored land', () => {
    const s = base();
    const at = spot(s, (x, y, t) => t === 'grass' && around(s, x, y, 'forest') >= 3);
    const alone: State = {
      ...s,
      reveals: [
        [at.x, at.y, 0],
        [at.x + 1, at.y, 0],
      ],
    };
    expect(surroundings(alone, 'woodcutter', at.x, at.y, revealed(alone))).toBe(1);
  });

  it('leave buildings that need no terrain, or only land, as they are', () => {
    const s = base();
    const land = revealed(s);
    const grass = spot(s, (_x, _y, t) => t === 'grass');
    expect(surroundings(s, 'farm', grass.x, grass.y, land)).toBe(1);
    expect(surroundings(s, 'hut', grass.x, grass.y, land)).toBe(1);
    const water = spot(s, (_x, _y, t) => t === 'water');
    expect(surroundings(s, 'harbour', water.x, water.y, land)).toBe(1);
  });

  it('fall when the forest beside a woodcutter is cleared', () => {
    const s = base();
    const at = spot(s, (x, y, t) => t === 'grass' && around(s, x, y, 'forest') === 3);
    let built = must(s, { type: 'build', building: 'woodcutter', ...at });
    expect(rates(built).wood).toBe(12);
    const forest = spot(
      built,
      (x, y, t) =>
        t === 'forest' &&
        !findHere(built, x, y) &&
        Math.max(Math.abs(x - at.x), Math.abs(y - at.y)) === 1,
    );
    built = must(built, { type: 'clear', ...forest });
    expect(rates(built).wood).toBe(10);
  });
});
