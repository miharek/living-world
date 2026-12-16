import type { Signal } from '@preact/signals';
import { phaseAt } from '../sim/time';

const pad = (n: number) => String(n).padStart(2, '0');

/** M0 debug control: drags the time of day so the lighting can be checked. */
export function DebugTime({ hour }: { hour: Signal<number> }) {
  const h = hour.value;
  const minutes = Math.round(h * 60);
  return (
    <label class="card debug-time">
      <span class="debug-time__label">
        Debug time{' '}
        <strong>
          {pad(Math.floor(minutes / 60) % 24)}:{pad(minutes % 60)}
        </strong>{' '}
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
  );
}
