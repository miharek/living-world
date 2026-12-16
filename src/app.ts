import { computed, effect, signal } from '@preact/signals';
import { h, render } from 'preact';
import { START_HOUR } from './balance';
import { createScene } from './render/scene';
import { frontier, newWorld, revealed, revealedTiles, terrain, worldName } from './sim/world';
import { DebugCard } from './ui/DebugCard';
import './ui/style.css';

// shortcut: a new random world on every load until saving arrives (M3); ?seed= pins one.
const seed =
  Number(new URLSearchParams(location.search).get('seed')) ||
  crypto.getRandomValues(new Uint32Array(1))[0]!;
const world = newWorld(seed);
const land = revealed(world);

const hour = signal<number>(START_HOUR);
const selected = signal<{ x: number; y: number } | null>(null);
const selection = computed(() => {
  const tile = selected.value;
  if (!tile) return null;
  const name = land.has(`${tile.x},${tile.y}`) ? terrain(world, tile.x, tile.y) : 'unknown land';
  return `${name[0]!.toUpperCase()}${name.slice(1)} (${tile.x}, ${tile.y})`;
});

const view = createScene(
  document.getElementById('scene')!,
  seed,
  revealedTiles(world, land),
  frontier(world, land),
  (tile) => (selected.value = tile),
);
effect(() => view.setHour(hour.value));
effect(() => view.select(selected.value));
render(h(DebugCard, { name: worldName(seed), hour, selection }), document.getElementById('ui')!);
