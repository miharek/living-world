import { BUILDINGS } from '../sim/buildings';
import { RESOURCES, type State } from '../sim/state';

/** The save format version. Raising it needs a migration below and a sample in tests/sim/saves. */
export const SAVE_VERSION = 8;

export type Save = State & { version: number; savedAt: number };

/** Turns `old` of version n into version n + 1. Never edit one once it has shipped. */
const MIGRATIONS: Record<number, (old: Record<string, unknown>) => Record<string, unknown>> = {
  // Version 2 adds finds (M7): nothing has been searched in an older world.
  1: (old) => ({ ...old, version: 2, found: [] }),
  2: (old) => ({ ...old, version: 3, cleared: [], gathered: { day: 0, tiles: [] } }),
  // Version 4 adds plans (REWORK R2): an older world has none waiting.
  3: (old) => ({ ...old, version: 4, plans: [] }),
  // Version 5 adds scouts (REWORK R3): every reveal after the first was one exploration.
  4: (old) => ({
    ...old,
    version: 5,
    trips: [],
    explored: (old.reveals as unknown[]).length - 1,
    journal: [],
  }),
  // Version 6 adds schools and study (docs/EVOLVE.md, E2): nothing taught, nothing studied.
  5: (old) => ({ ...old, version: 6, knowledge: 0, studying: null, progress: {} }),
  // Version 7 adds bricks (docs/LOOP.md, cycle 1): none in store, none ever made.
  6: (old) => ({
    ...old,
    version: 7,
    resources: { ...(old.resources as object), bricks: 0 },
    produced: { ...(old.produced as object), bricks: 0 },
  }),
  // Version 8 adds trees the player planted (docs/LOOP.md, cycle 4): none yet.
  7: (old) => ({ ...old, version: 8, planted: {} }),
};

export function toSave(state: State, savedAt: number): Save {
  return { version: SAVE_VERSION, ...structuredClone(state), savedAt };
}

const UNREADABLE = 'This save could not be read';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isInt = (v: unknown) => Number.isInteger(v);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Reads a save of any version so far, or throws an error that can be shown to the player. */
export function fromSave(raw: unknown): { state: State; savedAt: number } {
  if (!isObj(raw) || !isInt(raw.version) || (raw.version as number) < 1)
    throw new Error(UNREADABLE);
  if ((raw.version as number) > SAVE_VERSION)
    throw new Error('This save is from a newer version of the game');
  let save = raw;
  for (let v = raw.version as number; v < SAVE_VERSION; v++) save = MIGRATIONS[v]!(save);

  const s = save;
  const resources = (r: unknown) =>
    isObj(r) && RESOURCES.every((res) => isNum(r[res]) && (r[res] as number) >= 0);
  const some = (r: unknown) =>
    isObj(r) &&
    Object.entries(r).every(
      ([res, n]) => (RESOURCES as readonly string[]).includes(res) && isNum(n) && n >= 0,
    );
  const point = (p: unknown) => isObj(p) && isInt(p.x) && isInt(p.y);
  const cell = (c: unknown) => Array.isArray(c) && c.length === 2 && c.every(isInt);
  // A trip under way has all of these; one waiting has none.
  const trip = (t: unknown) =>
    point(t) &&
    isObj(t) &&
    cell(t.home) &&
    (t.left === undefined
      ? t.path === undefined && t.sees === undefined && t.walked === undefined
      : isNum(t.left) &&
        Array.isArray(t.path) &&
        t.path.length > 0 &&
        t.path.every(cell) &&
        isInt(t.sees) &&
        isInt(t.walked) &&
        (t.walked as number) >= 0 &&
        (t.walked as number) <= t.path.length);
  const ok =
    isInt(s.seed) &&
    point(s.origin) &&
    Array.isArray(s.reveals) &&
    s.reveals.length > 0 &&
    s.reveals.every((r) => Array.isArray(r) && r.length === 3 && r.every(isInt)) &&
    isNum(s.time) &&
    (s.time as number) >= 0 &&
    resources(s.resources) &&
    resources(s.produced) &&
    Array.isArray(s.buildings) &&
    s.buildings.every(
      (b) =>
        point(b) &&
        isObj(b) &&
        Object.hasOwn(BUILDINGS, b.type as string) &&
        (b.resting === undefined || b.resting === true) &&
        (b.level === undefined || (Number.isInteger(b.level) && (b.level as number) >= 2)),
    ) &&
    Array.isArray(s.plans) &&
    s.plans.every(
      (p) =>
        point(p) && isObj(p) && Object.hasOwn(BUILDINGS, p.type as string) && some(p.delivered),
    ) &&
    Array.isArray(s.trips) &&
    s.trips.every(trip) &&
    isInt(s.explored) &&
    (s.explored as number) >= 0 &&
    Array.isArray(s.journal) &&
    s.journal.every((e) => point(e) && isObj(e) && isInt(e.day) && typeof e.by === 'string') &&
    Array.isArray(s.insights) &&
    s.insights.every((i) => typeof i === 'string') &&
    typeof s.age === 'string' &&
    Array.isArray(s.found) &&
    s.found.every((k) => typeof k === 'string') &&
    Array.isArray(s.cleared) &&
    s.cleared.every((k) => typeof k === 'string') &&
    isObj(s.planted) &&
    Object.entries(s.planted).every(([k, t]) => /^-?\d+,-?\d+$/.test(k) && isNum(t)) &&
    isObj(s.gathered) &&
    isNum(s.gathered.day) &&
    Array.isArray(s.gathered.tiles) &&
    s.gathered.tiles.every((k) => typeof k === 'string') &&
    (s.hungryWinter === undefined || (isInt(s.hungryWinter) && (s.hungryWinter as number) >= 0)) &&
    isNum(s.knowledge) &&
    (s.knowledge as number) >= 0 &&
    (s.studying === null || typeof s.studying === 'string') &&
    isObj(s.progress) &&
    Object.values(s.progress).every((n) => isNum(n) && n >= 0) &&
    isNum(s.savedAt);
  if (!ok) throw new Error(UNREADABLE);
  const state = structuredClone(s) as unknown as Partial<Save>;
  const savedAt = state.savedAt!;
  delete state.version;
  delete state.savedAt;
  return { state: state as State, savedAt };
}
