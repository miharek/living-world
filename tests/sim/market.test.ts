import { describe, expect, it } from 'vitest';
import { TRADE } from '../../src/balance';
import { apply } from '../../src/sim/actions';
import { advance, caps } from '../../src/sim/economy';
import { unlocked } from '../../src/sim/insights';
import { cannotTrade, tradeRate } from '../../src/sim/market';
import { newWorld, noResources, type State } from '../../src/sim/state';
import { must, place, rich } from './helpers';

// docs/LOOP.md, cycle 2 (Build): a market, where the player trades one store for another.
const stocked = (s: State): State => ({
  ...s,
  resources: { ...noResources(), wood: 100, stone: 20, food: 100, supplies: 20 },
});
const market = (level = 1): State => {
  // Two huts: room for the three helpers an exchange needs.
  const s = stocked(place(place(place(rich(), 'hut'), 'hut'), 'market'));
  return {
    ...s,
    buildings: s.buildings.map((b) => (b.type === 'market' && level > 1 ? { ...b, level } : b)),
  };
};

describe('the market', () => {
  it('is learned when two storehouses stand, in an old world too', () => {
    const s = newWorld(1);
    expect(unlocked(s, 'market')).toBe(false);
    const stores = [0, 1].map((i) => ({ type: 'storehouse' as const, x: 40 + i, y: 40 }));
    expect(unlocked(advance({ ...s, buildings: stores.slice(0, 1) }, 1), 'market')).toBe(false);
    expect(unlocked(advance({ ...s, buildings: stores }, 1), 'market')).toBe(true);
  });

  it('gives 10 for 20, 13 at a market hall and 15 at an exchange', () => {
    expect([1, 2, 3].map((l) => tradeRate(market(l)))).toEqual([10, 13, 15]);
    const after = must(market(), { type: 'trade', give: 'wood', get: 'stone' });
    expect(after.resources.wood).toBe(100 - TRADE.lot);
    expect(after.resources.stone).toBe(20 + 10);
    expect(must(market(3), { type: 'trade', give: 'food', get: 'stone' }).resources.stone).toBe(35);
  });

  it('needs a market with its helper at work', () => {
    const idle = stocked(place(rich(), 'market'));
    expect(cannotTrade(idle, 'wood', 'stone')).toBe('The market needs a helper');
    expect(cannotTrade(stocked(rich()), 'wood', 'stone')).toBe('Build a market to trade');
  });

  it('refuses only what cannot be done: a full store, the same store, an unknown material', () => {
    const s = market();
    const full: State = { ...s, resources: { ...s.resources, stone: caps(s).stone - 5 } };
    expect(cannotTrade(full, 'wood', 'stone')).toBe('The stone stores are full');
    expect(cannotTrade(s, 'wood', 'wood')).toBe('Choose two different stores');
    expect(cannotTrade(s, 'wood', 'bricks')).toBe('Your people do not know bricks yet');
    const short: State = { ...s, resources: { ...s.resources, supplies: 5 } };
    // Too little to give is said as what it takes, never as a refusal for cost.
    expect(cannotTrade(short, 'supplies', 'wood')).toBe(`A trade takes ${TRADE.lot} supplies`);
    expect(apply(short, { type: 'trade', give: 'supplies', get: 'wood' }).ok).toBe(false);
  });
});
