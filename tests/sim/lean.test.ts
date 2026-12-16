import { describe, expect, it } from 'vitest';
import { AGE_NAMES, ageOf, lean } from '../../src/sim/lean';
import type { Placed, State } from '../../src/sim/state';
import { rich } from './helpers';

const world = (types: Placed['type'][], age = 'first'): State => ({
  ...rich(),
  age,
  buildings: types.map((type, i) => ({ type, x: i, y: 50 })),
});

describe('lean and age (SPEC section 16)', () => {
  it('scores water, growth and stone', () => {
    expect(
      lean(
        world([
          'dock',
          'stilt-house',
          'farm',
          'woodcutter',
          'quarry',
          'sawmill',
          'stone-house',
          'hut',
        ]),
      ),
    ).toEqual({ water: 3, growth: 1.5, stone: 4 });
  });

  it('names the age after the highest score', () => {
    expect(ageOf(world([]))).toBe('first');
    expect(ageOf(world(['hut', 'lantern', 'storehouse']))).toBe('first');
    expect(ageOf(world(['dock']))).toBe('water');
    expect(ageOf(world(['farm', 'dock', 'woodcutter']))).toBe('growth');
    expect(ageOf(world(['quarry', 'farm', 'sawmill']))).toBe('stone');
  });

  it('keeps the previous age on a tie', () => {
    expect(ageOf(world(['dock', 'farm'], 'water'))).toBe('water');
    expect(ageOf(world(['dock', 'farm'], 'growth'))).toBe('growth');
    expect(ageOf(world(['dock', 'farm'], 'first'))).toBe('first');
  });

  it('has a name for every age', () => {
    expect(AGE_NAMES).toEqual({
      first: 'the First Days',
      water: 'the Age of Reeds',
      growth: 'the Age of Orchards',
      stone: 'the Age of Chisels',
    });
  });
});
