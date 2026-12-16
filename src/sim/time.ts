import { DAY_SECONDS, PHASE_ENDS, START_HOUR } from '../balance';

export type Phase = (typeof PHASE_ENDS)[number]['phase'];

/** Phase of the day for a game hour; any hour wraps into 0 to 24. */
export function phaseAt(hour: number): Phase {
  const h = ((hour % 24) + 24) % 24;
  return PHASE_ENDS.find((p) => h < p.until)?.phase ?? 'night';
}

/** Day and hour of the world clock: a new world starts at 08:00 on day 1 (SPEC section 9). */
export function clock(state: { time: number }): { day: number; hour: number } {
  const hours = START_HOUR + (state.time / DAY_SECONDS) * 24;
  return { day: Math.floor(hours / 24) + 1, hour: hours % 24 };
}
