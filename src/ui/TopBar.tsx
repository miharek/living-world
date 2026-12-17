import type { Signal } from '@preact/signals';
import { idle as idleOf } from '../sim/buildings';
import { caps, effectiveRates, helpers, hunger, warmth } from '../sim/economy';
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
  const fed = hunger(s);
  const warm = warmth(s);
  const work = Math.min(fed, warm);
  const out = fed < 1 && warm < 1 ? 'food and firewood' : fed < 1 ? 'food' : 'firewood';
  const crew = helpers(s);
  // Buildings that need a helper and have none: said here so they are never missed.
  const idle = idleOf(s).filter(Boolean).length;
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
        {work < 1 && (
          <span class="hungry">
            Out of {out} · work at {Math.round(work * 100)}%
          </span>
        )}
      </button>
      <ul class="card resource-bar">
        {RESOURCES.map((res) => {
          const amount = Math.floor(s.resources[res]);
          return (
            <li key={res} class={amount >= cap[res] ? 'is-full' : undefined}>
              <span class="label">{capital(res)}</span>
              <span class="amount">
                {short(amount)}
                <small>/{short(cap[res])}</small>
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
