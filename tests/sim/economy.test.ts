import { describe, expect, it } from 'vitest';
import { apply, type Action } from '../../src/sim/actions';
import { advance, caps, rates } from '../../src/sim/economy';
import { newWorld, type State } from '../../src/sim/state';
import { clock } from '../../src/sim/time';
import { must, place, rich, spot } from './helpers';
import { grow } from './player';

/** A world with a staffed woodcutter and the given amount of wood. */
function cutting(wood: number): State {
  const state = place(place(rich(), 'hut'), 'woodcutter');
  return { ...state, resources: { ...state.resources, wood } };
}

describe('a new world', () => {
  it('starts with the resources of SPEC section 10, at 08:00 on day 1', () => {
    const state = newWorld(3);
    expect(state.resources).toEqual({ wood: 60, stone: 10, food: 30, supplies: 12 });
    expect(state.produced).toEqual({ wood: 0, stone: 0, food: 0, supplies: 0 });
    expect(state.buildings).toEqual([]);
    expect(clock(state)).toEqual({ day: 1, hour: 8 });
    expect(caps(state)).toBe(150);
  });
});

describe('advance', () => {
  it('adds each rate per minute, counts what was produced, and moves the clock', () => {
    const state = cutting(40);
    expect(rates(state).wood).toBe(8);
    const later = advance(state, 60);
    expect(later.resources.wood).toBeCloseTo(48);
    expect(later.produced.wood).toBeCloseTo(8);
    expect(later.time).toBe(state.time + 60);
  });

  it('stops production at the cap', () => {
    const later = advance(cutting(145), 600);
    expect(later.resources.wood).toBe(150);
    expect(later.produced.wood).toBeCloseTo(5);
  });

  it('keeps what is above the cap after a storehouse goes, but produces nothing until under it', () => {
    let state = place(cutting(300), 'storehouse');
    expect(caps(state)).toBe(350);
    const store = state.buildings.at(-1)!;
    state = must(state, { type: 'remove', x: store.x, y: store.y });
    expect(caps(state)).toBe(150);
    const wood = state.resources.wood;
    expect(wood).toBeGreaterThan(150);
    expect(advance(state, 600).resources.wood).toBe(wood);

    const spent: State = { ...state, resources: { ...state.resources, wood: 100 } };
    expect(advance(spent, 600).resources.wood).toBe(150);
  });

  it('gives the same result in one large step as in many small ones', () => {
    const { state } = grow(1, ['hut', 'woodcutter', 'hut', 'quarry', 'dock', 'farm', 'camp']);
    let small = state;
    for (let i = 0; i < 3600; i++) small = advance(small, 1);
    const large = advance(state, 3600);
    expect(large.resources.wood).toBe(150);
    expect(large.time).toBe(small.time);
    for (const res of ['wood', 'stone', 'food', 'supplies'] as const) {
      expect(large.resources[res], res).toBeCloseTo(small.resources[res], 6);
      expect(large.produced[res], res).toBeCloseTo(small.produced[res], 6);
    }
  });

  it('does not change the state it is given', () => {
    const state = cutting(40);
    const copy = structuredClone(state);
    advance(state, 60);
    expect(state).toEqual(copy);
  });

  it('runs the clock: one day lasts 8 real minutes', () => {
    const state = newWorld(3);
    expect(clock(advance(state, 8 * 60))).toEqual({ day: 2, hour: 8 });
    expect(clock(advance(state, 60)).hour).toBe(11);
  });
});

describe('gather', () => {
  const tileOf = (state: State, kind: string) => spot(state, (_x, _y, t) => t === kind);

  it.each([
    ['forest', 'wood', 2],
    ['rock', 'stone', 1],
    ['water', 'food', 2],
    ['grass', 'food', 1],
  ] as const)('a tap on %s gives %s %i', (kind, res, amount) => {
    const state = rich(1, 100);
    const after = must(state, { type: 'gather', ...tileOf(state, kind) });
    expect(after.resources[res] - state.resources[res]).toBe(amount);
    expect(after.produced[res]).toBe(amount);
  });

  it('gives nothing on sand', () => {
    const state = rich(1, 100);
    expect(apply(state, { type: 'gather', ...tileOf(state, 'sand') })).toEqual({
      ok: false,
      reason: 'Nothing to gather here',
    });
  });

  it('stops at the cap', () => {
    const state = rich(1, 150);
    expect(apply(state, { type: 'gather', ...tileOf(state, 'forest') })).toEqual({
      ok: false,
      reason: 'Wood storage is full',
    });
  });

  it('rests a tile until the next day once it is gathered', () => {
    const state = rich(1, 100);
    const at = tileOf(state, 'forest');
    const once = must(state, { type: 'gather', ...at });
    expect(apply(once, { type: 'gather', ...at })).toEqual({
      ok: false,
      reason: 'Already gathered today',
    });
    // Another tile is still fine, and the first grows back the next day.
    const other = spot(once, (x, y, t) => t === 'forest' && (x !== at.x || y !== at.y));
    expect(apply(once, { type: 'gather', ...other }).ok).toBe(true);
    const midnight = ((24 - 8) / 24) * 480;
    expect(apply(advance(once, midnight - 5), { type: 'gather', ...at }).ok).toBe(false);
    expect(apply(advance(once, midnight + 5), { type: 'gather', ...at }).ok).toBe(true);
  });

  it('needs explored land', () => {
    expect(apply(newWorld(1), { type: 'gather', x: 40, y: 40 })).toEqual({
      ok: false,
      reason: 'Explore this land first',
    });
  });
});

describe('apply', () => {
  it('never changes the state it is given', () => {
    const state = rich();
    const copy = structuredClone(state);
    const at = spot(state, (_x, _y, t) => t === 'grass');
    const moves: Action[] = [
      { type: 'build', building: 'hut', ...at },
      { type: 'gather', ...at },
      { type: 'remove', ...at },
    ];
    for (const move of moves) apply(state, move);
    expect(state).toEqual(copy);
  });
});

describe('a player', () => {
  it('grows from the starting resources to ten buildings in half an hour, by gathering and waiting', () => {
    const wishes = [
      'hut',
      'woodcutter',
      'hut',
      'quarry',
      'dock',
      'farm',
      'storehouse',
      'camp',
      'hut',
      'woodcutter',
    ] as const;
    for (let seed = 1; seed <= 30; seed++) {
      const { state, moves } = grow(seed, [...wishes]);
      expect(
        state.buildings.map((b) => b.type),
        `seed ${seed}`,
      ).toEqual(wishes);
      expect(moves.length, `seed ${seed}`).toBeLessThan(100);
      expect(state.time, `seed ${seed}`).toBeLessThan(30 * 60);
    }
  });
});
