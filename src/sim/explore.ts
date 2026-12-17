import { BUILDINGS, caps, staffed, type BuildingId } from './buildings';
import { hunger, rates } from './economy';
import { EXPLORE } from '../balance';
import { noResources, RESOURCES, type Resource, type Resources, type State } from './state';
import { exploreRadius } from './insights';
import { nights, season, untilNextSeason, type Season } from './time';
import { frontier, key, revealed } from './world';

/** Supplies it costs to explore at (x, y) (SPEC section 14). */
export function exploreCost(x: number, y: number): number {
  return EXPLORE.base + EXPLORE.step * Math.floor(Math.hypot(x, y) / EXPLORE.every);
}

/** How many times the player has explored: every reveal after the first. */
export const explorations = (state: State) => state.reveals.length - 1;

/** Null if (x, y) can be explored now, otherwise the one reason it cannot. */
export function cannotExplore(state: State, x: number, y: number): string | null {
  const land = revealed(state);
  if (land.has(key(x, y))) return 'Already explored';
  if (!frontier(state, land).some(([fx, fy]) => fx === x && fy === y))
    return 'Explore next to land you know';
  if (state.resources.supplies < exploreCost(x, y)) return 'Not enough supplies';
  return null;
}

/** Reveals the land around (x, y). Check `cannotExplore` first. */
export function explore(state: State, x: number, y: number): State {
  return {
    ...state,
    resources: { ...state.resources, supplies: state.resources.supplies - exploreCost(x, y) },
    reveals: [...state.reveals, [x, y, exploreRadius(state)]],
  };
}

export interface AwayReport {
  seconds: number;
  gained: Resources;
  nights: number;
  /** Insights discovered in the meantime. */
  learned: string[];
  /** Food eaten from the store and from what was made. */
  eaten: number;
  /** Whether people are hungry now: no food left, and less made than they eat. */
  hungry: boolean;
  /** The season now, if it is not the one the player left in. */
  season: Season | null;
  /** How many winters began in the meantime. */
  winters: number;
  /** Resources that reached their cap, so the store stopped what was made. */
  full: Resource[];
  /** Kinds of building standing idle for want of a helper, once each, in build order. */
  idle: BuildingId[];
}

function wintersBetween(from: number, to: number): number {
  let count = 0;
  for (let t = from + untilNextSeason({ time: from }); t <= to; t += untilNextSeason({ time: t }))
    if (season({ time: t }) === 'winter') count++;
  return count;
}

/** What happened between two states of the same world (SPEC section 13). */
export function awayReport(before: State, after: State): AwayReport {
  const gained = noResources();
  const working = staffed(after);
  for (const res of RESOURCES) gained[res] = after.produced[res] - before.produced[res];
  return {
    seconds: after.time - before.time,
    gained,
    nights: nights(after) - nights(before),
    learned: after.insights.filter((id) => !before.insights.includes(id)),
    eaten: Math.max(0, before.resources.food + gained.food - after.resources.food),
    hungry: hunger(after) < 1,
    season: season(after) === season(before) ? null : season(after),
    winters: wintersBetween(before.time, after.time),
    // Every store at its cap that something is made for, full before leaving or not.
    full: RESOURCES.filter((res) => rates(after)[res] > 0 && after.resources[res] >= caps(after)),
    idle: [
      ...new Set(
        after.buildings
          .filter((b, i) => BUILDINGS[b.type].workers > 0 && !working[i])
          .map((b) => b.type),
      ),
    ],
  };
}
