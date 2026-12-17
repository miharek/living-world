import {
  AGE_WINTER,
  EAT_PER_MINUTE,
  HUNGER_FLOOR,
  SEASON_FACTORS,
  WELL_FED,
  WINTER_EAT,
} from '../balance';
import { BUILDINGS, caps, level, staffed, surroundings, type BuildingId } from './buildings';
import { findBonus, siteBoost } from './finds';
import { boost } from './insights';
import { ageBoost, type Age } from './lean';
import { settle } from './progress';
import { revealed } from './world';
import { noResources, RESOURCES, type Resources, type State } from './state';
import { season, untilNextDawn, untilNextSeason, year } from './time';

/** The storage cap every resource shares (SPEC section 10). */
export { caps };

/** Helpers living in homes, and how many of them have a job (SPEC section 12). */
export function helpers(state: State): { total: number; used: number } {
  const working = staffed(state);
  return state.buildings.reduce(
    (h, b, i) => {
      const def = BUILDINGS[b.type];
      const homes = def.homes * level(b);
      return { total: h.total + homes, used: h.used + (working[i] ? def.workers : 0) };
    },
    { total: 0, used: 0 },
  );
}

/** Production per minute of every resource, from working buildings (SPEC section 13). */
export function rates(state: State): Resources {
  const working = staffed(state);
  const rate = noResources();
  const fed = wellFed(state) ? WELL_FED : 1;
  let known: Set<string> | undefined;
  const land = () => (known ??= revealed(state));
  state.buildings.forEach((b, i) => {
    if (!working[i]) return;
    const factor =
      boost(state, b, land) *
      surroundings(state, b.type, b.x, b.y, land()) *
      ageBoost(state, b.type) *
      siteBoost(state, b) *
      level(b) *
      fed *
      seasonFactor(state, b.type);
    for (const [res, n] of Object.entries(BUILDINGS[b.type].produces))
      rate[res as keyof Resources] += n * factor;
  });
  for (const [res, n] of Object.entries(findBonus(state))) rate[res as keyof Resources] *= 1 + n;
  for (const [res, n] of Object.entries(raisedBonus(state))) rate[res as keyof Resources] *= 1 + n;
  return rate;
}

/** How much more the whole island makes of each resource from its raised landmarks. */
export function raisedBonus(state: State): Resources {
  const bonus = noResources();
  for (const b of state.buildings)
    for (const [res, n] of Object.entries(BUILDINGS[b.type].raised))
      bonus[res as keyof Resources] += n * (level(b) - 1);
  return bonus;
}

/** How the season changes a building's output, with the age's own way through winter. */
export function seasonFactor(state: State, type: BuildingId): number {
  const now = season(state);
  const age = state.age as Age;
  const perk: Partial<Record<BuildingId, number>> | undefined =
    now === 'winter' && age !== 'first' ? AGE_WINTER[age].factors : undefined;
  return perk?.[type] ?? (SEASON_FACTORS[now] as Partial<Record<BuildingId, number>>)[type] ?? 1;
}

/** Spring after a winter the food lasted through: everyone works WELL_FED times as fast. */
export function wellFed(state: State): boolean {
  const y = year(state);
  return season(state) === 'spring' && y > 0 && state.hungryWinter !== y - 1;
}

/**
 * Food eaten a minute (SPEC section 13a): each working helper eats; helpers without work find
 * their own, except in winter, when everyone eats from the store and half as much again.
 */
export function upkeep(state: State): number {
  const { total, used } = helpers(state);
  if (season(state) !== 'winter') return used * EAT_PER_MINUTE;
  const age = state.age as Age;
  return total * EAT_PER_MINUTE * (age === 'first' ? WINTER_EAT : AGE_WINTER[age].eat);
}

/**
 * How fast work other than food goes: 1 while there is food, and when the store is empty and
 * people eat more than is made, the share of food they get, never below HUNGER_FLOOR.
 */
export function hunger(state: State, made = rates(state).food, eat = upkeep(state)): number {
  if (state.resources.food > 0 || made >= eat) return 1;
  return Math.max(HUNGER_FLOOR, made / eat);
}

/** What the store actually gains a minute: food after eating, other work after hunger. */
export function effectiveRates(state: State): Resources {
  const made = rates(state);
  const eat = upkeep(state);
  const work = hunger(state, made.food, eat);
  const out = noResources();
  for (const res of RESOURCES) out[res] = made[res] * work;
  out.food = work < 1 ? 0 : made.food - eat;
  return out;
}

/**
 * Adds `gains` without passing the cap. A resource already at or over the cap gains nothing,
 * and nothing above the cap is ever taken away. Counts what was added as produced.
 */
export function addCapped(state: State, gains: Partial<Resources>): State {
  const cap = caps(state);
  const resources = { ...state.resources };
  const produced = { ...state.produced };
  for (const res of RESOURCES) {
    const have = resources[res];
    const gain = gains[res] ?? 0;
    if (gain <= 0 || have >= cap[res]) continue;
    resources[res] = Math.min(cap[res], have + gain);
    produced[res] += resources[res] - have;
  }
  return { ...state, resources, produced };
}

/** Runs the world for `seconds`: production, eating, seasons and the clock (SPEC section 13). */
export function advance(state: State, seconds: number): State {
  let s = state;
  let left = seconds;
  // Rates hold still within a season, and insights that count nights fire at dawn, so run
  // each part up to the next season or dawn on its own and settle after it, as small steps do.
  while (left > 0) {
    const step = Math.min(left, untilNextSeason(s), untilNextDawn(s));
    s = settle(run(s, step));
    left -= step;
  }
  return settle(s);
}

/** Runs `seconds` within one season: fed until the food runs out, then hungry. */
function run(state: State, seconds: number): State {
  const made = rates(state);
  const eat = upkeep(state);
  const food = state.resources.food;
  const net = (made.food - eat) / 60;
  if (net >= 0 || food + net * seconds > 0) return grow(state, seconds, made, eat, 1);
  const fed = food > 0 ? -food / net : 0;
  const ran = season(state) === 'winter' ? { hungryWinter: year(state) } : {};
  const empty = { ...grow(state, fed, made, eat, 1), ...ran };
  return grow(
    { ...empty, resources: { ...empty.resources, food: 0 } },
    seconds - fed,
    made,
    eat,
    hunger({ ...empty, resources: { ...empty.resources, food: 0 } }, made.food, eat),
  );
}

/** `seconds` at a steady rate: food made less food eaten, the rest at `work` speed. */
function grow(state: State, seconds: number, made: Resources, eat: number, work: number): State {
  const gains = Object.fromEntries(
    RESOURCES.filter((r) => r !== 'food').map((r) => [r, (made[r] * work * seconds) / 60]),
  );
  const next = addCapped(state, gains);
  const food = state.resources.food;
  const net = ((made.food - eat) * seconds) / 60;
  const cap = caps(state).food;
  let after = food;
  if (work < 1) after = 0;
  else if (net < 0) after = Math.max(0, food + net);
  else if (food < cap) after = Math.min(cap, food + net);
  // Made = what the store gained plus what was eaten; food wasted at the cap is not counted.
  // Never below zero: it is zero when nothing is made, and rounding must not push it under.
  const eaten = work < 1 ? (made.food * seconds) / 60 : (eat * seconds) / 60;
  return {
    ...next,
    time: state.time + seconds,
    resources: { ...next.resources, food: after },
    produced: { ...next.produced, food: next.produced.food + Math.max(0, after - food + eaten) },
  };
}
