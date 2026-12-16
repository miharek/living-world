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

/** Noise octaves for elevation and moisture: weight, and size of one noise cell in tiles (SPEC section 8). */
export const OCTAVES = [
  { weight: 0.55, scale: 9 },
  { weight: 0.3, scale: 4 },
  { weight: 0.15, scale: 2 },
] as const;

/** Terrain thresholds, tuned so 100,000 tiles land near the SPEC section 8 target shares. */
export const TERRAIN = {
  waterBelow: 0.377,
  sandBelow: 0.4,
  rockAbove: 0.667,
  forestMoistureAbove: 0.538,
};

/** What a new world reveals and guarantees around its start tile (SPEC section 8). */
export const START = {
  revealRadius: 3,
  nearRadius: 3,
  minForest: 3,
  minWater: 2,
  rockRadius: 5,
  minRock: 1,
};
