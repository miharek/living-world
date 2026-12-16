import { INSIGHTS, nextHint } from '../sim/insights';
import { AGE_NAMES, lean, type Age } from '../sim/lean';
import type { State } from '../sim/state';
import { clock } from '../sim/time';
import { Modal } from './Modal';
import { capital, num } from './text';

const LEANS = [
  ['water', 'Water'],
  ['growth', 'Growth'],
  ['stone', 'Stone'],
] as const;

/** Lean bars, discovered insights and one hint (SPEC section 17). */
export function WorldPanel(props: { name: string; state: State; close: () => void }) {
  const s = props.state;
  const score = lean(s);
  const top = Math.max(1, ...Object.values(score));
  const found = INSIGHTS.filter((i) => s.insights.includes(i.id));
  const hint = nextHint(s);
  return (
    <Modal title={props.name} action="Close" close={props.close}>
      <p>
        Day {clock(s).day}, {AGE_NAMES[s.age as Age]}.
      </p>
      <h3>What your world leans to</h3>
      <ul class="leans">
        {LEANS.map(([kind, label]) => (
          <li key={kind}>
            <span>{label}</span>
            <span class="bar">
              <span style={{ width: `${(score[kind] / top) * 100}%` }} />
            </span>
            <span class="score">{num(score[kind])}</span>
          </li>
        ))}
      </ul>
      <h3>What your people have learned</h3>
      {found.length ? (
        <ul class="learned">
          {found.map((i) => (
            <li key={i.id}>
              <strong>{i.name}.</strong> {i.toast}
            </li>
          ))}
        </ul>
      ) : (
        <p>Nothing yet.</p>
      )}
      {hint && <p class="hint">{capital(hint.hint)}</p>}
    </Modal>
  );
}
