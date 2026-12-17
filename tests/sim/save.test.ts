import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fromSave, SAVE_VERSION, toSave } from '../../src/save/format';
import { exportText, importText } from '../../src/save/transfer';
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

  it('gives a version 1 world an empty list of searched finds', () => {
    expect(fromSave(sample(1)).state.found).toEqual([]);
    expect(fromSave(sample(2)).state.found).toEqual(['5,-2']);
  });

  it('gives a version 2 world no cleared tiles and nothing gathered today', () => {
    expect(fromSave(sample(2)).state.cleared).toEqual([]);
    expect(fromSave(sample(2)).state.gathered).toEqual({ day: 0, tiles: [] });
    expect(fromSave(sample(3)).state.cleared).toEqual(['2,1']);
    expect(fromSave(sample(3)).state.gathered).toEqual({ day: 1, tiles: ['0,1'] });
  });

  it('gives a version 7 world nothing planted', () => {
    expect(fromSave(sample(7)).state.planted).toEqual({});
    expect(fromSave(sample(8)).state.planted).toEqual({ '3,2': 120.5 });
  });

  it('gives a version 6 world no bricks, in store or ever made', () => {
    const old = fromSave(sample(6)).state;
    expect([old.resources.bricks, old.produced.bricks]).toEqual([0, 0]);
    expect(old.resources.wood).toBe(sample(6).resources.wood);
    const now = fromSave(sample(7)).state;
    expect([now.resources.bricks, now.produced.bricks]).toEqual([7, 9]);
  });

  it('gives a version 5 world nothing taught and nothing studied', () => {
    const old = fromSave(sample(5)).state;
    expect([old.knowledge, old.studying, old.progress]).toEqual([0, null, {}]);
    const now = fromSave(sample(6)).state;
    expect([now.knowledge, now.studying, now.progress]).toEqual([
      12.5,
      'carpentry',
      { carpentry: 20, cartography: 45 },
    ]);
  });

  it('gives a version 3 world no plans, and keeps a plan with what it was given', () => {
    expect(fromSave(sample(3)).state.plans).toEqual([]);
    expect(fromSave(sample(4)).state.plans).toEqual([
      { type: 'quarry', x: 2, y: 0, delivered: { wood: 6 } },
    ]);
  });

  it('gives a version 4 world no trips or journal, and counts its explorations', () => {
    const old = fromSave(sample(4)).state;
    expect(old.trips).toEqual([]);
    expect(old.journal).toEqual([]);
    expect(old.explored).toBe(1);
    const now = fromSave(sample(5)).state;
    expect(now.trips).toHaveLength(2);
    expect(now.trips[1]).toEqual({ x: -4, y: 0, home: [0, 0] });
    expect(now.journal).toEqual([{ x: 5, y: -2, day: 2, by: 'Mira' }]);
  });

  it('refuses a trip half under way, or a journal entry with no finder', () => {
    const save = sample(5);
    delete save.trips[0].path;
    expect(() => fromSave(save)).toThrow('This save could not be read');
    const other = sample(5);
    delete other.journal[0].by;
    expect(() => fromSave(other)).toThrow('This save could not be read');
  });

  it('refuses a plan of an unknown kind, or one given something that is not stock', () => {
    const save = sample(4);
    save.plans[0].type = 'castle';
    expect(() => fromSave(save)).toThrow('This save could not be read');
    const odd = sample(4);
    odd.plans[0].delivered = { gold: 3 };
    expect(() => fromSave(odd)).toThrow('This save could not be read');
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

  it('keeps a resting building, and refuses a resting mark that is not true', () => {
    // Older saves have no resting mark at all, which means working: no migration is needed.
    expect(fromSave(sample(SAVE_VERSION)).state.buildings.some((b) => 'resting' in b)).toBe(false);
    const save = sample(SAVE_VERSION);
    save.buildings[0].resting = true;
    expect(fromSave(save).state.buildings[0]!.resting).toBe(true);
    save.buildings[0].resting = 'yes';
    expect(() => fromSave(save)).toThrow('This save could not be read');
  });

  it('keeps a raised landmark, and refuses a level that is not a whole number above 1', () => {
    // Older saves have no level, which means level 1: no migration is needed.
    expect(fromSave(sample(SAVE_VERSION)).state.buildings.some((b) => 'level' in b)).toBe(false);
    const save = sample(SAVE_VERSION);
    save.buildings[0].level = 3;
    expect(fromSave(save).state.buildings[0]!.level).toBe(3);
    for (const bad of [1, 0, 2.5, '3', -2]) {
      save.buildings[0].level = bad;
      expect(() => fromSave(save), String(bad)).toThrow('This save could not be read');
    }
  });
});

describe('export and import', () => {
  it('carry a world as one line of text', () => {
    const { state } = grow(2, ['hut', 'dock']);
    const text = exportText(state, 1_700_000_000_000);
    expect(text).toMatch(/^[A-Za-z0-9+/=]+$/);
    expect(importText(`  ${text}\n`)).toEqual({ state, savedAt: 1_700_000_000_000 });
    expect(importText(JSON.stringify(toSave(state, 5))).state).toEqual(state);
  });

  it('refuse text that is not a save', () => {
    expect(() => importText('hello')).toThrow('This save could not be read');
    expect(() => importText('')).toThrow('This save could not be read');
  });
});
