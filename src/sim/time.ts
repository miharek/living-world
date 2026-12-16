import { PHASE_ENDS } from '../balance';

export type Phase = (typeof PHASE_ENDS)[number]['phase'];

/** Phase of the day for a game hour; any hour wraps into 0 to 24. */
export function phaseAt(hour: number): Phase {
  const h = ((hour % 24) + 24) % 24;
  return PHASE_ENDS.find((p) => h < p.until)?.phase ?? 'night';
}
