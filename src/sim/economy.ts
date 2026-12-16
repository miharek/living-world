import { BASE_CAP } from '../balance';
import { BUILDINGS, staffed } from './buildings';
import { boost } from './insights';
import { settle } from './progress';
import { revealed } from './world';
import { noResources, RESOURCES, type Resources, type State } from './state';

/** The storage cap every resource shares (SPEC section 10). */
export function caps(state: State): number {
  return state.buildings.reduce((cap, b) => cap + BUILDINGS[b.type].storage, BASE_CAP);
}

/** Helpers living in homes, and how many of them have a job (SPEC section 12). */
export function helpers(state: State): { total: number; used: number } {
  const working = staffed(state);
  return state.buildings.reduce(
    (h, b, i) => {
      const def = BUILDINGS[b.type];
      return { total: h.total + def.homes, used: h.used + (working[i] ? def.workers : 0) };
    },
    { total: 0, used: 0 },
  );
}

/** Production per minute of every resource, from working buildings (SPEC section 13). */
export function rates(state: State): Resources {
  const working = staffed(state);
  const rate = noResources();
  let known: Set<string> | undefined;
  const land = () => (known ??= revealed(state));
  state.buildings.forEach((b, i) => {
    if (!working[i]) return;
    const factor = boost(state, b, land);
    for (const [res, n] of Object.entries(BUILDINGS[b.type].produces))
      rate[res as keyof Resources] += n * factor;
  });
  return rate;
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
    if (gain <= 0 || have >= cap) continue;
    resources[res] = Math.min(cap, have + gain);
    produced[res] += resources[res] - have;
  }
  return { ...state, resources, produced };
}

/** Runs the world for `seconds`: production up to the cap, and the clock (SPEC section 13). */
export function advance(state: State, seconds: number): State {
  const rate = rates(state);
  const gains = Object.fromEntries(RESOURCES.map((res) => [res, (rate[res] / 60) * seconds]));
  return settle({ ...addCapped(state, gains), time: state.time + seconds });
}
