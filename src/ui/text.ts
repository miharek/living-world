import { AGE, SITE_FIND } from '../balance';
import { FIND_NAMES, siteBoost } from '../sim/finds';
import { BUILDINGS, surroundings, type BuildingId } from '../sim/buildings';
import { placeBoosts, unlocked, type Effect } from '../sim/insights';
import { favoured, type Age } from '../sim/lean';
import type { Placed, Resource, State } from '../sim/state';

export const capital = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** "10 wood, 5 stone" */
export const amounts = (list: Partial<Record<Resource, number | string>>) =>
  Object.entries(list)
    .map(([res, n]) => `${n} ${res}`)
    .join(', ');

/** "2 h 13 min", "45 min", "under a minute" */
export function duration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'Under a minute';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** "wood", "wood and stone", "wood, stone and food" */
export function listOf(words: string[]): string {
  return words.length < 2
    ? (words[0] ?? '')
    : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
}

/** A number with at most one decimal: 8, 7.5. */
export const num = (n: number) => String(Math.round(n * 10) / 10);

/** A whole amount that fits the resource bar: 950, then 1.2k, 12k. */
export const short = (n: number) =>
  n < 1000
    ? String(n)
    : n < 10000
      ? `${num(Math.floor(n / 100) / 10)}k`
      : `${Math.floor(n / 1000)}k`;

/** What a new season brings, said when it comes (SPEC section 13a). */
export const SEASON_NEWS = {
  spring: 'Spring has come. The fields wake up.',
  summer: 'Summer has come. Farms grow more.',
  autumn: 'Autumn has come. In winter everyone eats from the store: fill it now.',
  winter: 'Winter has come. Everyone eats from the store, and farms and docks make less.',
} as const;

/** What a find or a clearing gives, said as a gain: "+30 stone, +8 supplies". */
export const gains = (list: Partial<Record<Resource, number>>) =>
  Object.entries(list)
    .map(([res, n]) => `+${n} ${res}`)
    .join(', ');

/** What an insight does, said after its news: "New to build: stone house." */
export function effectText(effect: Effect): string {
  if ('unlock' in effect)
    return `New to build: ${listOf([effect.unlock].flat().map((id) => BUILDINGS[id].name.toLowerCase()))}.`;
  if ('beside' in effect)
    return `${capital(plural(BUILDINGS[effect.boost].name))} ${besideText(effect)} make ${num((effect.factor - 1) * 100)}% more.`;
  if ('boost' in effect)
    return `${BUILDINGS[effect.boost].name}s near ${effect.near} make ${num((effect.factor - 1) * 100)}% more.`;
  return `Exploring now shows land ${effect.exploreRadius} tiles around.`;
}

/** "quarries", "fishing docks" */
export const plural = (name: string) => name.toLowerCase().replace(/([^aeiou])y$/, '$1ie') + 's';

/** What the world's age gives, naming only buildings already discovered: "" in the first days. */
export function ageText(state: State): string {
  const names = favoured(state.age as Age)
    // Landmarks too lean, but there is only one of each: the age is about the many.
    .filter(
      (id) =>
        Object.keys(BUILDINGS[id].produces).length && !BUILDINGS[id].unique && unlocked(state, id),
    )
    .map((id) => plural(BUILDINGS[id].name));
  return names.length ? `${capital(listOf(names))} make ${AGE.bonus * 100}% more.` : '';
}

/** "beside a fishing dock", "near a woodcutter" */
const besideText = (e: { beside: BuildingId; radius: number }) =>
  `${e.radius > 1 ? 'near' : 'beside'} a ${BUILDINGS[e.beside].name.toLowerCase()}`;

/**
 * Why a building makes more where it stands, one reason each, so the player sees what moving
 * it would cost: "75% more for the water around it", "50% more beside a fishing dock".
 */
export function placeReasons(state: State, b: Placed, land: Set<string>): string[] {
  const pct = (f: number) => `${num((f - 1) * 100)}% more`;
  const around = surroundings(state, b.type, b.x, b.y, land);
  const out =
    around > 1 ? [`${pct(around)} for the ${BUILDINGS[b.type].needsNearby} around it`] : [];
  for (const e of placeBoosts(state, b, () => land))
    out.push(`${pct(e.factor)} ${'beside' in e ? besideText(e) : `near ${e.near}`}`);
  const site = siteBoost(state, b);
  if (site > 1) out.push(`${pct(site)} on ${FIND_NAMES[SITE_FIND.kind].toLowerCase()}`);
  return out;
}

/** For "Needs room for 1600 food": the discovered buildings that hold more of it, or null. */
export function roomHint(state: State, why: string | null): string | null {
  const res = why?.match(/^Needs room for \d+ (\w+)$/)?.[1] as Resource | undefined;
  if (!res) return null;
  const holders = (Object.keys(BUILDINGS) as BuildingId[]).filter(
    (id) => (BUILDINGS[id].storage[res] ?? 0) > 0 && !BUILDINGS[id].unique && unlocked(state, id),
  );
  return holders.length
    ? `${capital(listOf(holders.map((id) => plural(BUILDINGS[id].name))))} hold more ${res}.`
    : null;
}
