import { computed, effect, signal } from '@preact/signals';
import { h, render, Fragment } from 'preact';
import { DAY_SECONDS, START_HOUR } from './balance';
import { createScene } from './render/scene';
import { apply, type Action } from './sim/actions';
import { advance } from './sim/economy';
import { newWorld } from './sim/state';
import { clock } from './sim/time';
import { frontier, revealed, revealedTiles, worldName } from './sim/world';
import { TileSheet } from './ui/TileSheet';
import { TopBar } from './ui/TopBar';
import './ui/style.css';

const params = new URLSearchParams(location.search);
// shortcut: a new random world on every load until saving arrives (M3); ?seed= pins one.
const seed = Number(params.get('seed')) || crypto.getRandomValues(new Uint32Array(1))[0]!;
// Time belongs to the game. Only the test build (VITE_TEST_HOOKS=1, never deployed) lets
// screenshots and tests start the clock at ?hour= and stop it with ?still.
const hooks = import.meta.env.VITE_TEST_HOOKS === '1';
const still = hooks && params.has('still');
const startHour = hooks && params.has('hour') ? Number(params.get('hour')) : START_HOUR;
const state = signal(
  advance(newWorld(seed), ((((startHour - START_HOUR) % 24) + 24) % 24) * (DAY_SECONDS / 24)),
);
const selected = signal<{ x: number; y: number } | null>(null);
const notice = signal<string | null>(null);

/** The only way the game state changes on a player's move. */
function act(action: Action) {
  const result = apply(state.value, action);
  if (result.ok) state.value = result.state;
  notice.value = result.ok ? null : result.reason;
}

// Screenshots and tests make moves through the same door as the UI.
if (still) Object.assign(window, { act });

const land = revealed(state.value);
const view = createScene(
  document.getElementById('scene')!,
  seed,
  revealedTiles(state.value, land),
  frontier(state.value, land),
  (tile) => {
    selected.value = tile;
    notice.value = null;
  },
);
const buildings = computed(() => state.value.buildings);
effect(() => view.setHour(clock(state.value).hour));
effect(() => view.setBuildings(buildings.value));
effect(() => view.select(selected.value));

// The loop: production and the clock about twice a second. While the tab is hidden nothing
// runs; on return the whole gap is advanced at once.
let last = performance.now();
setInterval(() => {
  if (document.hidden || still) return;
  const now = performance.now();
  state.value = advance(state.value, (now - last) / 1000);
  last = now;
}, 500);

render(
  h(Fragment, null, [
    h(TopBar, { name: worldName(seed), state }),
    h(TileSheet, {
      state,
      tile: selected,
      notice,
      act,
      close: () => (selected.value = null),
    }),
  ]),
  document.getElementById('ui')!,
);
