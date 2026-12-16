import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fromSave, SAVE_VERSION, toSave } from '../../src/save/format';
import { advance } from '../../src/sim/economy';
import { grow } from './player';

const sample = (version: number) =>
  JSON.parse(readFileSync(new URL(`./saves/v${version}.json`, import.meta.url), 'utf8'));

describe('save', () => {
  it('round-trips a world through JSON', () => {
    const { state } = grow(4, ['hut', 'woodcutter', 'quarry', 'farm']);
    const world = advance(state, 1234.5);
    const text = JSON.stringify(toSave(world, 1_700_000_000_000));
    expect(fromSave(JSON.parse(text))).toEqual({ state: world, savedAt: 1_700_000_000_000 });
  });

  it('loads a sample of every save version there has been', () => {
    for (let version = 1; version <= SAVE_VERSION; version++) {
      const { state, savedAt } = fromSave(sample(version));
      expect(state.seed, `v${version}`).toBe(1);
      expect(state.buildings.length, `v${version}`).toBe(3);
      expect(savedAt, `v${version}`).toBe(1_800_000_000_000);
    }
  });

  it('refuses what is not a save, and saves from a newer game', () => {
    expect(() => fromSave('nope')).toThrow('This save could not be read');
    expect(() => fromSave({ ...sample(1), buildings: 'x' })).toThrow('This save could not be read');
    expect(() => fromSave({ ...sample(1), version: SAVE_VERSION + 1 })).toThrow(
      'This save is from a newer version of the game',
    );
  });

  it('refuses unknown building types', () => {
    const save = sample(1);
    save.buildings[0].type = 'castle';
    expect(() => fromSave(save)).toThrow('This save could not be read');
  });
});
