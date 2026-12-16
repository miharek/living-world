import type { Signal } from '@preact/signals';
import { BUILDINGS, staffed } from '../sim/buildings';
import { caps, effectiveRates, helpers, hunger } from '../sim/economy';
import { AGE_NAMES, type Age } from '../sim/lean';
import { RESOURCES, type State } from '../sim/state';
import { clock, phaseAt, season } from '../sim/time';
import { capital, num, short } from './text';

/** Title card and resource bar (SPEC section 17). Tapping the title card opens the world panel. */
export function TopBar(props: { name: string; state: Signal<State>; open: () => void }) {
  const s = props.state.value;
  const { day, hour } = clock(s);
  const cap = caps(s);
  const rate = effectiveRates(s);
  const work = hunger(s);
  const crew = helpers(s);
  // Buildings that need a helper and have none: said here so they are never missed.
  const working = staffed(s);
  const idle = s.buildings.filter((b, i) => BUILDINGS[b.type].workers > 0 && !working[i]).length;
  return (
    <header class="top">
      <button
        class="card title-card"
        onClick={props.open}
        aria-label={`${props.name}, world panel`}
      >
        <strong>{props.name}</strong>
        <span>
          Day {day} · {season(s)} · {phaseAt(hour)}
        </span>
        <span class="age">{capital(AGE_NAMES[s.age as Age])}</span>
        {work < 1 && <span class="hungry">Out of food · work at {Math.round(work * 100)}%</span>}
      </button>
      <ul class="card resource-bar">
        {RESOURCES.map((res) => {
          const amount = Math.floor(s.resources[res]);
          return (
            <li key={res} class={amount >= cap ? 'is-full' : undefined}>
              <span class="label">{capital(res)}</span>
              <span class="amount">
                {short(amount)}
                <small>/{short(cap)}</small>
              </span>
              <span class={rate[res] < 0 ? 'rate is-falling' : 'rate'}>
                {rate[res]
                  ? `${rate[res] > 0 ? '+' : '−'}${num(Math.abs(rate[res]))}/min`
                  : '\u00a0'}
              </span>
            </li>
          );
        })}
        <li>
          <span class="label">Helpers</span>
          <span class="amount" data-testid="helpers">
            {crew.used}
            <small>/{crew.total}</small>
          </span>
          <span class="rate is-falling" data-testid="idle">
            {idle ? `${idle} idle` : '\u00a0'}
          </span>
        </li>
      </ul>
    </header>
  );
}
