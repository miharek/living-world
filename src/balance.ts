/** Every tunable game number lives here (CLAUDE.md rule 6). */

/** Game hour a new world starts at (SPEC section 9). */
export const START_HOUR = 8;

/** Each phase lasts until its end hour; after the last one it is night again (SPEC section 9). */
export const PHASE_ENDS = [
  { until: 5, phase: 'night' },
  { until: 7.5, phase: 'dawn' },
  { until: 11, phase: 'morning' },
  { until: 14, phase: 'midday' },
  { until: 17, phase: 'afternoon' },
  { until: 19, phase: 'golden hour' },
  { until: 20.5, phase: 'dusk' },
] as const;
