import type { Signal } from '@preact/signals';
import { hunger, warmth } from '../sim/economy';
import { AGE_NAMES, type Age } from '../sim/lean';
import { RESOURCES, type State } from '../sim/state';
import { clock, phaseAt, season } from '../sim/time';
import { Icon } from './Cost';
import { capital, short } from './text';

/**
 * The title card (SPEC section 17): world name, day, season and age. The only number on the
 * main screen is the day; stock is drawn in the world, and counted in the ledger (REWORK R2).
 * Tapping it opens the world panel.
 */
export function TopBar(props: {
  name: string;
  state: Signal<State>;
  open: () => void;
  ledger: () => void;
}) {
  const s = props.state.value;
  const { day, hour } = clock(s);
  const fed = hunger(s);
  const warm = warmth(s);
  const out = fed < 1 && warm < 1 ? 'food and firewood' : fed < 1 ? 'food' : 'firewood';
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
        {Math.min(fed, warm) < 1 && <span class="hungry">Out of {out}: work is slower</span>}
      </button>
      {/* Stock at a glance, the owner's call over screen rule 2; caps and rates are in the ledger. */}
      <button class="card stores" onClick={props.ledger}>
        <span class="sr-only">Stores: </span>
        {RESOURCES.map((res, i) => (
          <span key={res} class="stock" data-testid={`stock-${res}`}>
            <Icon res={res} />
            {short(Math.floor(s.resources[res]))}
            <span class="sr-only">
              {` ${res}`}
              {i < RESOURCES.length - 1 ? ',' : ''}
            </span>
          </span>
        ))}
      </button>
    </header>
  );
}
