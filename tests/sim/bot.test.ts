import { expect, it } from 'vitest';
import { INSIGHTS } from '../../src/sim/insights';
import { play } from './bot';

// SPEC section 21: the balance bot finds every insight within 60 minutes of active play and is
// never stuck. It guards against soft locks when numbers change.
it.each([1, 2, 3, 4, 5, 6, 7, 8])(
  'the balance bot finds all six insights in an hour, seed %i',
  (seed) => {
    const { found, stuckAt, state } = play(seed, 60);
    expect(stuckAt).toBeNull();
    expect(Object.keys(found).sort()).toEqual(INSIGHTS.map((i) => i.id).sort());
    for (const [id, seconds] of Object.entries(found))
      expect(seconds, id).toBeLessThanOrEqual(3600);
    expect(state.buildings.length).toBeGreaterThanOrEqual(15);
  },
);
