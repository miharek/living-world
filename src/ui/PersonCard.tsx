import type { Signal } from '@preact/signals';
import { people, pose } from '../render/life';
import { BUILDINGS } from '../sim/buildings';
import type { State } from '../sim/state';

/** A person tapped on the map: who they are, where they live and work, and what they're doing. */
export function PersonCard({ state, who }: { state: Signal<State>; who: Signal<number | null> }) {
  if (who.value === null) return null;
  const s = state.value;
  const p = people(s)[who.value];
  if (!p) return null;
  const q = pose(p, s.time);
  const name = (type: keyof typeof BUILDINGS) => BUILDINGS[type].name.toLowerCase();
  const job = p.job === undefined ? null : name(s.buildings[p.job]!.type);
  const store = p.store ? name(p.store) : null;
  const doing = {
    asleep: 'Asleep at home.',
    home: 'At home.',
    idle: 'Sitting by the door. There is no work for them yet.',
    'to work': `Walking to the ${job}.`,
    working: `At work at the ${job}.`,
    carrying: `Carrying ${q.carrying} to the ${store}.`,
    back: `Walking back from the ${store}.`,
    'to home': 'Walking home.',
  }[q.doing];
  return (
    <section class="card tile-sheet" aria-label={p.name} data-person={who.value}>
      <header>
        <h2>{p.name}</h2>
        <button class="close" aria-label="Close" onClick={() => (who.value = null)}>
          ×
        </button>
      </header>
      <p class="status">{doing}</p>
      <p class="why">
        Lives in the {name(p.homeType)}. {job ? `Works at the ${job}.` : 'Has no work yet.'}
      </p>
    </section>
  );
}
