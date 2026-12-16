import type { Signal } from '@preact/signals';
import { phaseAt } from '../sim/time';

const pad = (n: number) => String(n).padStart(2, '0');

interface Props {
  name: string;
  hour: Signal<number>;
  /** What is selected, for example "Grass (2, -1)", or null. */
  selection: Signal<string | null>;
}

/** Debug controls until the real UI arrives: world name, time slider and the selected tile. */
export function DebugCard({ name, hour, selection }: Props) {
  const h = hour.value;
  const minutes = Math.round(h * 60);
  return (
    <div class="card debug-card">
      <label>
        <span class="debug-card__line">
          <strong>{name}</strong> · {pad(Math.floor(minutes / 60) % 24)}:{pad(minutes % 60)}{' '}
          {phaseAt(h)}
        </span>
        <input
          type="range"
          min={0}
          max={23.95}
          step={0.05}
          value={h}
          aria-label="Time of day"
          onInput={(e) => (hour.value = Number(e.currentTarget.value))}
        />
      </label>
      <p class="debug-card__line" aria-live="polite">
        {selection.value ?? 'Tap a tile to select it'}
      </p>
    </div>
  );
}
