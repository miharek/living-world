import { describe, expect, it } from 'vitest';
import { AGE_NAMES, ageBoost, ageOf, lean } from '../../src/sim/lean';
import { rates } from '../../src/sim/economy';
import { ageText } from '../../src/ui/text';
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

  // A lead of 3, not 1, since the age now gives a bonus: changing it is a commitment.
  it('keeps the age until another lean leads it by at least 3', () => {
    const docks = ['dock', 'dock', 'dock'] as const;
    const farms = (n: number) => Array<'farm'>(n).fill('farm');
    expect(ageOf(world([...docks, ...farms(3)], 'water'))).toBe('water');
    expect(ageOf(world([...docks, ...farms(5)], 'water'))).toBe('water');
    expect(ageOf(world([...docks, ...farms(5), 'woodcutter'], 'water'))).toBe('water');
    expect(ageOf(world([...docks, ...farms(6)], 'water'))).toBe('growth');
    // A tie at the start keeps the first days.
    expect(ageOf(world(['dock', 'dock', 'dock', 'farm', 'farm', 'farm'], 'first'))).toBe('first');
  });

  it('gives the buildings of its lean 20% more, and nothing to the others', () => {
    const made = (types: Placed['type'][], age: string) => rates(world(['hut', ...types], age));
    expect(made(['dock'], 'water').food / made(['dock'], 'first').food).toBeCloseTo(1.2);
    expect(made(['farm'], 'water').food / made(['farm'], 'first').food).toBeCloseTo(1);
    expect(made(['quarry'], 'stone').stone / made(['quarry'], 'first').stone).toBeCloseTo(1.2);
    expect(made(['woodcutter'], 'growth').wood / made(['woodcutter'], 'first').wood).toBeCloseTo(
      1.2,
    );
    expect(ageBoost(world([], 'first'), 'dock')).toBe(1);
    expect(ageBoost(world([], 'water'), 'hut')).toBe(1);
  });

  it('says what the age gives, naming only buildings already discovered', () => {
    expect(ageText(world([], 'first'))).toBe('');
    // Smokehouses and harbours not yet known are not named; the one lighthouse never is.
    const fresh = { ...world(['dock', 'dock', 'dock'], 'water'), insights: [] };
    expect(ageText(fresh)).toBe('Fishing docks make 20% more.');
    expect(ageText(world([], 'water'))).toBe(
      'Fishing docks, smokehouses and harbours make 20% more.',
    );
    expect(ageText(world([], 'stone'))).toBe('Quarries and sawmills make 20% more.');
    expect(ageText(world([], 'growth'))).toBe('Farms and woodcutters make 20% more.');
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
