import type { Signal } from '@preact/signals';
import { caps, helpers, rates } from '../sim/economy';
import { RESOURCES, type State } from '../sim/state';
import { clock, phaseAt } from '../sim/time';
import { capital } from './text';

/** Title card and resource bar (SPEC section 17). */
export function TopBar({ name, state }: { name: string; state: Signal<State> }) {
  const s = state.value;
  const { day, hour } = clock(s);
  const cap = caps(s);
  const rate = rates(s);
  const crew = helpers(s);
  return (
    <header class="top">
      <div class="card title-card">
        <strong>{name}</strong>
        <span>
          Day {day} · {phaseAt(hour)}
        </span>
      </div>
      <ul class="card resource-bar">
        {RESOURCES.map((res) => {
          const amount = Math.floor(s.resources[res]);
          return (
            <li key={res} class={amount >= cap ? 'is-full' : undefined}>
              <span class="label">{capital(res)}</span>
              <span class="amount">
                {amount}
                <small>/{cap}</small>
              </span>
              <span class="rate">+{rate[res]}/min</span>
            </li>
          );
        })}
        <li>
          <span class="label">Helpers</span>
          <span class="amount" data-testid="helpers">
            {crew.used}
            <small>/{crew.total}</small>
          </span>
        </li>
      </ul>
    </header>
  );
}
