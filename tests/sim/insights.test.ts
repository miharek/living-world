import { describe, expect, it } from 'vitest';
import { apply } from '../../src/sim/actions';
import { canBuild } from '../../src/sim/buildings';
import { advance, rates } from '../../src/sim/economy';
import { exploreRadius, INSIGHTS, unlocked } from '../../src/sim/insights';
import { newWorld, type State } from '../../src/sim/state';
import { disc, terrain } from '../../src/sim/world';
import { must, near, place, rich, spot } from './helpers';

const DAY = 480;
const fired = (s: State, id: string) => s.insights.filter((i) => i === id).length;

/** A rich world with no insights at all. */
const bare = (): State => ({ ...rich(), insights: [] });

describe('insights', () => {
  it('are the six of SPEC section 15, each with a toast and a hint', () => {
    expect(INSIGHTS.map((i) => i.id)).toEqual([
      'stilts',
      'saw-blades',
      'masonry',
      'irrigation',
      'lanterns',
      'map-making',
    ]);
    for (const i of INSIGHTS) {
      expect(i.toast, i.id).toMatch(/^[A-Z].*\.$/);
      expect(i.hint, i.id).toMatch(/^[A-Z].*\.$/);
      expect(i.name, i.id).toMatch(/^[A-Z]/);
    }
  });

  it('stilts: fires once, when 2 fishing docks stand', () => {
    let s = place(bare(), 'dock');
    expect(fired(s, 'stilts')).toBe(0);
    s = place(s, 'dock');
    expect(fired(s, 'stilts')).toBe(1);
    s = place(s, 'dock');
    expect(fired(s, 'stilts')).toBe(1);
  });

  it('saw blades: fires once, when 300 wood has been produced in total', () => {
    let s = place(place(bare(), 'hut'), 'woodcutter');
    s = { ...s, resources: { ...s.resources, wood: 0 }, produced: { ...s.produced, wood: 290 } };
    s = advance(s, 60);
    expect(fired(s, 'saw-blades')).toBe(0);
    s = advance(s, 15);
    expect(fired(s, 'saw-blades')).toBe(1);
    s = advance(s, 600);
    expect(fired(s, 'saw-blades')).toBe(1);
  });

  it('masonry: fires when 120 stone has been produced, gathering included', () => {
    const base = bare();
    let s: State = {
      ...base,
      resources: { ...base.resources, stone: 0 },
      produced: { ...base.produced, stone: 119 },
    };
    expect(fired(s, 'masonry')).toBe(0);
    s = must(s, { type: 'gather', ...spot(s, (_x, _y, t) => t === 'rock') });
    expect(fired(s, 'masonry')).toBe(1);
  });

  it('irrigation: fires when 3 farms stand, and farms with water within 2 tiles grow 50% more', () => {
    let s = place(place(bare(), 'hut'), 'hut');
    const wet = spot(
      s,
      (x, y, t) => t === 'grass' && disc(x, y, 2).some(([a, b]) => terrain(s, a, b) === 'water'),
    );
    const dry = spot(
      s,
      (x, y, t) => t === 'grass' && !disc(x, y, 2).some(([a, b]) => terrain(s, a, b) === 'water'),
    );
    s = must(s, { type: 'build', building: 'farm', ...wet });
    s = must(s, { type: 'build', building: 'farm', ...dry });
    expect(rates(s).food).toBe(10);
    expect(fired(s, 'irrigation')).toBe(0);
    s = must(s, {
      type: 'build',
      building: 'farm',
      ...spot(
        s,
        (x, y, t) => t === 'grass' && !disc(x, y, 2).some(([a, b]) => terrain(s, a, b) === 'water'),
      ),
    });
    expect(fired(s, 'irrigation')).toBe(1);
    expect(rates(s).food).toBe(7.5 + 5 + 5);
  });

  it('lanterns: fires once the first night has passed', () => {
    const s = newWorld(1);
    expect(fired(advance(s, DAY * 0.8), 'lanterns')).toBe(0);
    expect(fired(advance(s, DAY * 0.9), 'lanterns')).toBe(1);
  });

  it('map making: fires after 6 explorations, and exploring then reveals radius 3', () => {
    let s: State = { ...newWorld(1), resources: { wood: 0, stone: 0, food: 0, supplies: 150 } };
    expect(exploreRadius(s)).toBe(2);
    const targets: [number, number][] = [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
      [7, 0],
      [-7, 0],
    ];
    targets.forEach(([x, y], i) => {
      expect(fired(s, 'map-making'), `before exploration ${i + 1}`).toBe(0);
      s = must(s, { type: 'explore', x, y });
    });
    expect(fired(s, 'map-making')).toBe(1);
    expect(exploreRadius(s)).toBe(3);
    s = must(s, { type: 'explore', x: 10, y: 0 });
    expect(s.reveals.at(-1)).toEqual([10, 0, 3]);
  });

  it('keep locked buildings out of reach until they are discovered', () => {
    const s = bare();
    const water = spot(s, (x, y, t) => t === 'water' && near(s, x, y, 'land'));
    expect(unlocked(s, 'stilt-house')).toBe(false);
    expect(canBuild(s, 'stilt-house', water.x, water.y)).toBe('Not discovered yet');
    expect(unlocked(s, 'hut')).toBe(true);
    const later = { ...s, insights: ['stilts'] };
    expect(canBuild(later, 'stilt-house', water.x, water.y)).toBeNull();
  });

  it('come in the order they were discovered, and survive a failed move', () => {
    let s = place(place(bare(), 'dock'), 'dock');
    expect(s.insights).toEqual(['stilts']);
    expect(apply(s, { type: 'remove', x: 999, y: 999 }).ok).toBe(false);
    s = advance(s, DAY);
    expect(s.insights).toEqual(['stilts', 'lanterns']);
  });
});
