import { computed, effect, signal } from '@preact/signals';
import { h, render } from 'preact';
import {
  AUTOSAVE_SECONDS,
  AWAY_CAP_SECONDS,
  AWAY_REPORT_MIN_SECONDS,
  DAY_SECONDS,
  START_HOUR,
} from './balance';
import { createScene } from './render/scene';
import { fromSave, toSave } from './save/format';
import { keepUnreadable, readSave, writeSave, writeSaveNow } from './save/storage';
import { apply, type Action } from './sim/actions';
import { advance } from './sim/economy';
import { awayReport, type AwayReport } from './sim/explore';
import { newWorld, type State } from './sim/state';
import { clock } from './sim/time';
import { frontier, revealed, revealedTiles, worldName } from './sim/world';
import { INSIGHTS } from './sim/insights';
import { RESOURCES } from './sim/state';
import { loadSettings, saveSettings } from './save/settings';
import { Game } from './ui/Game';
import type { Pop } from './ui/Pops';
import './ui/style.css';

const params = new URLSearchParams(location.search);
// Time belongs to the game. Only the test build (VITE_TEST_HOOKS=1, never deployed) lets
// screenshots and tests open a fresh world with ?seed=, start its clock at ?hour= and stop
// time with ?still.
const hooks = import.meta.env.VITE_TEST_HOOKS === '1';
const still = hooks && params.has('still');
const fresh = hooks && params.has('seed');

function freshWorld(): State {
  const seed = fresh ? Number(params.get('seed')) : crypto.getRandomValues(new Uint32Array(1))[0]!;
  const startHour = hooks && params.has('hour') ? Number(params.get('hour')) : START_HOUR;
  return advance(
    newWorld(seed),
    ((((startHour - START_HOUR) % 24) + 24) % 24) * (DAY_SECONDS / 24),
  );
}

/** The saved world advanced by the time away, or a fresh one, and what to tell the player. */
async function load(): Promise<{ world: State; report: AwayReport | null; notice: string | null }> {
  const raw = fresh ? null : await readSave();
  if (raw == null) return { world: freshWorld(), report: null, notice: null };
  try {
    const saved = fromSave(raw);
    const away = Math.min(Math.max(0, (Date.now() - saved.savedAt) / 1000), AWAY_CAP_SECONDS);
    const world = advance(saved.state, away);
    const report = away >= AWAY_REPORT_MIN_SECONDS ? awayReport(saved.state, world) : null;
    return { world, report, notice: null };
  } catch (e) {
    keepUnreadable(raw);
    const notice = `${(e as Error).message}. A new world has begun, and the old save is kept.`;
    return { world: freshWorld(), report: null, notice };
  }
}

const loaded = await load();
const state = signal(loaded.world);
const selected = signal<{ x: number; y: number } | null>(null);
const notice = signal<string | null>(null);
const report = signal(loaded.report);
const toasts = signal<string[]>(loaded.notice ? [loaded.notice] : []);
const pops = signal<Pop[]>([]);
const settings = loadSettings();
const intro = signal(!settings.introSeen && !still);
effect(() => {
  if (intro.value || settings.introSeen) return;
  saveSettings({ ...settings, introSeen: true });
  settings.introSeen = true;
});

let popId = 0;

/** The only way the game state changes on a player's move. */
function act(action: Action) {
  const before = state.value;
  const result = apply(before, action);
  if (result.ok) state.value = result.state;
  notice.value = result.ok ? null : result.reason;
  if (result.ok && action.type === 'gather') {
    const at = view.screenOf(action.x, action.y);
    const text = RESOURCES.filter((r) => result.state.produced[r] > before.produced[r])
      .map((r) => `+${Math.round(result.state.produced[r] - before.produced[r])} ${r}`)
      .join(' ');
    const pop = { id: ++popId, text, x: at.x, y: at.y };
    pops.value = [...pops.value, pop];
    setTimeout(() => (pops.value = pops.value.filter((p) => p !== pop)), 1000);
  }
}

function save(now = Date.now()) {
  void writeSave(toSave(state.value, now));
}
function saveNow() {
  const snapshot = toSave(state.value, Date.now());
  writeSaveNow(snapshot);
  void writeSave(snapshot);
}

const view = createScene(document.getElementById('scene')!, state.value.seed, (tile) => {
  selected.value = tile;
  notice.value = null;
});
// Screenshots and tests make moves through the same door as the UI, and find tiles on screen.
if (hooks) Object.assign(window, { act, screenOf: view.screenOf });

// Each insight gets a toast as it is found; those found while away are in the report.
const insights = computed(() => state.value.insights);
let known = insights.peek();
effect(() => {
  const now = insights.value;
  const fresh = INSIGHTS.filter((i) => now.includes(i.id) && !known.includes(i.id));
  known = now;
  if (fresh.length) toasts.value = [...toasts.peek(), ...fresh.map((i) => i.toast)];
});

const reveals = computed(() => state.value.reveals);
const buildings = computed(() => state.value.buildings);
effect(() => {
  const { seed, origin } = state.peek();
  const land = { seed, origin, reveals: reveals.value };
  const tiles = revealed(land);
  view.setLand(revealedTiles(land, tiles), frontier(land, tiles));
});
effect(() => view.setHour(clock(state.value).hour));
effect(() => view.setBuildings(buildings.value));
effect(() => {
  const tile = selected.value;
  view.select(tile);
  // Keep the tapped tile in sight above the sheet that opens for it.
  if (tile)
    requestAnimationFrame(() => {
      const sheet = document.querySelector('.tile-sheet')?.getBoundingClientRect().top;
      const bar = document.querySelector('.top')?.getBoundingClientRect().bottom ?? 0;
      if (sheet) view.keepInView(tile, bar + 24, sheet - 48);
    });
});

// The loop: production and the clock about twice a second, a save every few seconds. While
// the tab is hidden nothing runs; on return the gap is advanced at once, as on a reload.
let last = Date.now();
let lastSave = last;
setInterval(() => {
  if (document.hidden || still) return;
  const now = Date.now();
  const seconds = Math.min((now - last) / 1000, AWAY_CAP_SECONDS);
  last = now;
  const before = state.value;
  state.value = advance(before, seconds);
  if (seconds >= AWAY_REPORT_MIN_SECONDS) report.value = awayReport(before, state.value);
  if (now - lastSave >= AUTOSAVE_SECONDS * 1000) {
    lastSave = now;
    save(now);
  }
}, 500);
if (!still) {
  document.addEventListener('visibilitychange', () => document.hidden && saveNow());
  addEventListener('pagehide', saveNow);
}

render(
  h(Game, {
    name: worldName(state.value.seed),
    state,
    selected,
    notice,
    report,
    toasts,
    pops,
    intro,
    act,
  }),
  document.getElementById('ui')!,
);
