import { EXPLORE, INSIGHT_NUMBERS as N } from '../balance';
import { BUILDINGS, type BuildingId } from './buildings';
import { findAt, FIND_NAMES, type FindId } from './finds';
import type { Placed, Resource, State } from './state';
import { nights } from './time';
import { disc, key, revealed, terrain, type Terrain } from './world';

/** When an insight fires. Each kind is checked by `met` below. */
type Condition =
  | { standing: BuildingId; count: number }
  | { produced: Resource; total: number }
  | { nights: number }
  | { explorations: number }
  | { finds: number }
  | { buildings: number }
  | { searched: FindId };

/** What an insight changes. Each kind is applied by a function below. */
export type Effect =
  | { unlock: BuildingId | BuildingId[] }
  | { boost: BuildingId; near: Terrain; radius: number; factor: number }
  | { boost: BuildingId; beside: BuildingId; radius: number; factor: number }
  | { exploreRadius: number };

export interface Insight {
  /** Written into saves; never changes meaning. */
  id: string;
  name: string;
  when: Condition;
  effect: Effect;
  toast: string;
  hint: string;
}

/** Insights replace a tech tree (SPEC section 15). Each fires once, when its condition is met. */
export const INSIGHTS: Insight[] = [
  {
    id: 'stilts',
    name: 'Stilts',
    when: { standing: 'dock', count: N.stilts.docks },
    effect: { unlock: 'stilt-house' },
    toast: 'Your people learned to build on water.',
    hint: 'Your people keep looking at the water.',
  },
  {
    id: 'saw-blades',
    name: 'Saw blades',
    when: { produced: 'wood', total: N.sawBlades.wood },
    effect: { unlock: 'sawmill' },
    toast: 'A better way to cut wood has been found.',
    hint: 'The woodcutters are tired of their axes.',
  },
  {
    id: 'masonry',
    name: 'Masonry',
    when: { produced: 'stone', total: N.masonry.stone },
    effect: { unlock: 'stone-house' },
    toast: 'Your people learned to shape stone.',
    hint: 'Loose stones are piling up.',
  },
  {
    id: 'irrigation',
    name: 'Irrigation',
    when: { standing: 'farm', count: N.irrigation.farms },
    effect: {
      boost: 'farm',
      near: 'water',
      radius: N.irrigation.radius,
      factor: N.irrigation.factor,
    },
    toast: 'Channels now carry water to the fields.',
    hint: 'The farmers are digging little channels.',
  },
  {
    id: 'lanterns',
    name: 'Lanterns',
    when: { nights: N.lanterns.nights },
    effect: { unlock: 'lantern' },
    toast: 'Someone has made a light that lasts the night.',
    hint: 'The nights are very dark.',
  },
  {
    id: 'map-making',
    name: 'Map making',
    when: { explorations: N.mapMaking.explorations },
    effect: { exploreRadius: N.mapMaking.radius },
    toast: 'Your explorers started drawing maps.',
    hint: 'Someone is scratching lines in the sand.',
  },
  {
    id: 'preserving',
    name: 'Preserving',
    when: { nights: N.preserving.nights },
    effect: { unlock: 'smokehouse' },
    toast: 'Your people learned to smoke and dry food for the cold months.',
    hint: 'Your people worry about the cold months.',
  },
  {
    id: 'old-stories',
    name: 'Old stories',
    when: { finds: N.oldStories.finds },
    effect: { exploreRadius: N.oldStories.radius },
    toast: 'The old finds tell of lands farther out. Explorers now see more.',
    hint: 'The old things your people found keep them talking at night.',
  },
  {
    id: 'granaries',
    name: 'Granaries',
    when: { produced: 'food', total: N.granaries.food },
    effect: { unlock: 'granary' },
    toast: 'Your people learned to keep grain dry and safe.',
    hint: 'There is more food than there are baskets.',
  },
  {
    id: 'shipwrights',
    name: 'Shipwrights',
    when: { explorations: N.shipwrights.explorations },
    effect: { unlock: 'harbour' },
    toast: 'Your people learned to build boats that go farther out.',
    hint: 'The explorers want to cross the water.',
  },
  {
    id: 'great-works',
    name: 'Great works',
    when: { buildings: N.greatWorks.buildings },
    effect: { unlock: ['lighthouse', 'long-hall', 'tower'] },
    toast: 'Your people want to build something that will last.',
    hint: 'Your people sketch tall shapes in the dirt.',
  },
  {
    id: 'fish-racks',
    name: 'Fish racks',
    when: { nights: N.fishRacks.nights },
    effect: {
      boost: 'smokehouse',
      beside: 'dock',
      radius: N.fishRacks.radius,
      factor: N.fishRacks.factor,
    },
    toast: 'After a winter of smoked fish, your people dry the catch where it lands.',
    hint: 'The smokehouse fires smell of the sea.',
  },
  {
    id: 'timber-yards',
    name: 'Timber yards',
    when: { buildings: N.timberYards.buildings },
    effect: {
      boost: 'sawmill',
      beside: 'woodcutter',
      radius: N.timberYards.radius,
      factor: N.timberYards.factor,
    },
    toast: 'Logs now go straight from the axe to the saw.',
    hint: 'Logs pile up between the woodcutters and the sawmills.',
  },
  {
    id: 'star-paths',
    name: 'Star paths',
    when: { searched: 'stones' },
    effect: { exploreRadius: N.starPaths.radius },
    toast: 'The standing stones line up with the stars. Your explorers can find their way farther.',
    hint: 'Travellers tell of rings of tall stones, far out past the edge of the map.',
  },
  {
    id: 'stonecutters',
    name: 'Stonecutters',
    when: { produced: 'stone', total: N.stonecutters.stone },
    effect: { unlock: 'mason' },
    toast: 'Your quarry workers learned to cut stone in clean blocks.',
    hint: 'So much stone has passed through your hands.',
  },
  {
    id: 'grafting',
    name: 'Grafting',
    when: { produced: 'food', total: N.grafting.food },
    effect: { unlock: 'orchard' },
    toast: 'Your people learned to graft fruit trees at the forest edge.',
    hint: 'The wild apples by the forest are small but sweet.',
  },
];

function met(state: State, when: Condition): boolean {
  if ('standing' in when)
    return state.buildings.filter((b) => b.type === when.standing).length >= when.count;
  if ('produced' in when) return state.produced[when.produced] >= when.total;
  if ('nights' in when) return nights(state) >= when.nights;
  if ('finds' in when) return state.found.length >= when.finds;
  // Only buildings that house, work or store count, so cheap lanterns are no shortcut.
  if ('buildings' in when)
    return (
      state.buildings.filter((b) => {
        const def = BUILDINGS[b.type];
        return def.homes || def.workers || Object.keys(def.storage).length;
      }).length >= when.buildings
    );
  if ('searched' in when)
    return state.found.some((t) => {
      const [x, y] = t.split(',').map(Number) as [number, number];
      return findAt(state, x, y) === when.searched;
    });
  return state.explored >= when.explorations;
}

/** Adds every insight whose condition has become true, once, in table order. */
export function discover(state: State): State {
  const found = INSIGHTS.filter((i) => !state.insights.includes(i.id) && met(state, i.when));
  return found.length
    ? { ...state, insights: [...state.insights, ...found.map((i) => i.id)] }
    : state;
}

const effects = (state: State) =>
  INSIGHTS.filter((i) => state.insights.includes(i.id)).map((i) => i.effect);

/** Whether a building may be built: locked only while the insight that unlocks it is missing. */
export function unlocked(state: State, building: BuildingId): boolean {
  return INSIGHTS.every(
    (i) =>
      !('unlock' in i.effect) ||
      ![i.effect.unlock].flat().includes(building) ||
      state.insights.includes(i.id),
  );
}

/** How far exploring reveals. */
export function exploreRadius(state: State): number {
  return effects(state).reduce(
    (r, e) => ('exploreRadius' in e ? Math.max(r, e.exploreRadius) : r),
    EXPLORE.radius,
  );
}

/**
 * The production factor discovered insights give a building where it stands. `land` is asked
 * for only when a boost applies, since rebuilding the explored set is not free.
 */
export function boost(state: State, building: Placed, land = () => revealed(state)): number {
  return placeBoosts(state, building, land).reduce((f, e) => f * e.factor, 1);
}

type Boost = Extract<Effect, { boost: BuildingId }>;

/** The discovered boosts that apply to a building where it stands, so the sheet can name them. */
export function placeBoosts(state: State, building: Placed, land = () => revealed(state)): Boost[] {
  const out: Boost[] = [];
  for (const e of effects(state)) {
    if (!('boost' in e) || e.boost !== building.type) continue;
    const around = disc(building.x, building.y, e.radius);
    let near: boolean;
    if ('beside' in e) {
      const spots = new Set(around.map(([x, y]) => key(x, y)));
      near = state.buildings.some((b) => b.type === e.beside && spots.has(key(b.x, b.y)));
    } else {
      const known = land();
      near = around.some(([x, y]) => known.has(key(x, y)) && terrain(state, x, y) === e.near);
    }
    if (near) out.push(e);
  }
  return out;
}

/** The first insight not yet found, for the world panel's hint. */
export const nextHint = (state: State) => INSIGHTS.find((i) => !state.insights.includes(i.id));

/** How a locked building is learned, and how far along that is; null once it can be built. */
export function learnedWhen(state: State, building: BuildingId): string | null {
  const insight = INSIGHTS.find(
    (i) =>
      'unlock' in i.effect &&
      [i.effect.unlock].flat().includes(building) &&
      !state.insights.includes(i.id),
  );
  if (!insight) return null;
  const w = insight.when;
  const far = (n: number) => ` ${Math.floor(n)} so far.`;
  if ('standing' in w)
    return (
      `Learned when ${w.count} ${BUILDINGS[w.standing].name.toLowerCase()}s stand.` +
      far(state.buildings.filter((b) => b.type === w.standing).length)
    );
  if ('produced' in w)
    return `Learned after ${w.total} ${w.produced} made.` + far(state.produced[w.produced]);
  if ('nights' in w) return `Learned after ${w.nights} nights.` + far(nights(state));
  if ('finds' in w) return `Learned after ${w.finds} finds searched.` + far(state.found.length);
  if ('buildings' in w) return `Learned when ${w.buildings} buildings stand.`;
  if ('searched' in w)
    return `Learned by looking closer at ${FIND_NAMES[w.searched].toLowerCase()}.`;
  return `Learned after ${w.explorations} trips by scouts.` + far(state.explored);
}
