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

  it('names the age after the highest score, once it reaches 3', () => {
    expect(ageOf(world([]))).toBe('first');
    expect(ageOf(world(['hut', 'lantern', 'storehouse']))).toBe('first');
    expect(ageOf(world(['dock']))).toBe('first');
    expect(ageOf(world(['dock', 'dock']))).toBe('first');
    expect(ageOf(world(['dock', 'dock', 'dock']))).toBe('water');
    expect(ageOf(world(['farm', 'farm', 'farm', 'dock', 'woodcutter']))).toBe('growth');
    expect(ageOf(world(['quarry', 'farm', 'sawmill']))).toBe('stone');
  });

  it('keeps the age until another lean leads it by at least 1', () => {
    const docks = ['dock', 'dock', 'dock'] as const;
    expect(ageOf(world([...docks, 'farm', 'farm', 'farm'], 'water'))).toBe('water');
    expect(ageOf(world([...docks, 'farm', 'farm', 'farm', 'woodcutter'], 'water'))).toBe('water');
    expect(ageOf(world([...docks, 'farm', 'farm', 'farm', 'farm'], 'water'))).toBe('growth');
    // A tie at the start keeps the first days.
    expect(ageOf(world(['dock', 'dock', 'dock', 'farm', 'farm', 'farm'], 'first'))).toBe('first');
  });

  it('returns to the first days when nothing that leans is left', () => {
    expect(ageOf(world(['hut'], 'water'))).toBe('first');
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
