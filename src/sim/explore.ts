import { EXPLORE } from '../balance';
import { noResources, RESOURCES, type Resources, type State } from './state';
import { exploreRadius } from './insights';
import { nights } from './time';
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
}

/** What happened between two states of the same world (SPEC section 13). */
export function awayReport(before: State, after: State): AwayReport {
  const gained = noResources();
  for (const res of RESOURCES) gained[res] = after.produced[res] - before.produced[res];
  return {
    seconds: after.time - before.time,
    gained,
    nights: nights(after) - nights(before),
    learned: after.insights.filter((id) => !before.insights.includes(id)),
  };
}
