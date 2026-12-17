import { START, START_RESOURCES } from '../balance';
import type { BuildingId } from './buildings';
import { findStart, type Land } from './world';

export type Resource = 'wood' | 'stone' | 'food' | 'supplies';
export type Resources = Record<Resource, number>;
export const RESOURCES: Resource[] = ['wood', 'stone', 'food', 'supplies'];

/** A building on the map. Its type id is written into saves and never changes meaning. */
export interface Placed {
  type: BuildingId;
  x: number;
  y: number;
  /** Set by the player: it takes no helpers and makes nothing. Absent means working. */
  resting?: true;
  /** A raised landmark's level, 2 or more. Absent means 1. */
  level?: number;
}

/**
 * A building waiting for its materials (REWORK R2). It holds its cell and counts as no
 * building for any other rule until what it was given meets its cost.
 */
export interface Plan {
  type: BuildingId;
  x: number;
  y: number;
  /** What the stores have moved into it so far. */
  delivered: Partial<Resources>;
}

/** The whole game state: one plain, serializable object. */
export interface State extends Land {
  /** Real seconds the world has run since it began. */
  time: number;
  resources: Resources;
  /** Lifetime totals produced, by buildings and by gathering. */
  produced: Resources;
  /** Buildings in the order they were built; helpers are handed out in this order. */
  buildings: Placed[];
  /** Plans in the order stock goes to them. */
  plans: Plan[];
  /** Insight ids in the order they were discovered. */
  insights: string[];
  /** The age the world is in; ties between leans keep it (SPEC section 16). */
  age: string;
  /** Tiles whose find has been searched, as "x,y" (SPEC section 14a). */
  found: string[];
  /** Forest and rock tiles cleared to grass, as "x,y" (SPEC section 11a). */
  cleared: string[];
  /** Tiles gathered on `day`; each grows back the next day (SPEC section 13). */
  gathered: { day: number; tiles: string[] };
  /** The year (0 is the first) of the latest winter the food ran out in; absent if never. */
  hungryWinter?: number;
}

export const noResources = (): Resources => ({ wood: 0, stone: 0, food: 0, supplies: 0 });

/** A new world: start tile found, start area revealed, starting resources. */
export function newWorld(seed: number): State {
  return {
    seed,
    origin: findStart(seed),
    reveals: [[0, 0, START.revealRadius]],
    time: 0,
    resources: { ...START_RESOURCES },
    produced: noResources(),
    buildings: [],
    plans: [],
    insights: [],
    age: 'first',
    found: [],
    cleared: [],
    gathered: { day: 0, tiles: [] },
  };
}
