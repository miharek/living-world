import { expect, it } from 'vitest';
import { INSIGHTS } from '../../src/sim/insights';
import { play } from './bot';

/** The six insights of 0.1; the rest came later and take longer by design. */
const FIRST = ['stilts', 'saw-blades', 'masonry', 'irrigation', 'lanterns', 'map-making'];

// SPEC section 21: the balance bot finds the first six insights within 60 minutes of active
// play, all of them within 120, and is never stuck. It guards against soft locks. Insights
// that wait on a far find are destinations beyond that arc; a test in insights.test.ts
// proves each can fire.
const FAR = INSIGHTS.filter((i) => 'searched' in i.when).map((i) => i.id);
it.each([1, 2, 3, 4, 5, 6, 7, 8])(
  'the balance bot finds every insight in time and is never stuck, seed %i',
  (seed) => {
    const { found, stuckAt, state } = play(seed, 120);
    expect(stuckAt).toBeNull();
    expect(
      Object.keys(found)
        .filter((id) => !FAR.includes(id))
        .sort(),
    ).toEqual(
      INSIGHTS.map((i) => i.id)
        .filter((id) => !FAR.includes(id))
        .sort(),
    );
    for (const [id, seconds] of Object.entries(found))
      expect(seconds, id).toBeLessThanOrEqual(FIRST.includes(id) ? 3600 : 7200);
    expect(state.buildings.length).toBeGreaterThanOrEqual(21);
    // The landmarks give the second hour's surplus somewhere to go.
    for (const id of ['lighthouse', 'long-hall', 'tower'])
      expect(
        state.buildings.some((b) => b.type === id),
        id,
      ).toBe(true);
  },
  60_000,
);
