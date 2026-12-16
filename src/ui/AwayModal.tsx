import type { AwayReport } from '../sim/explore';
import { INSIGHTS } from '../sim/insights';
import { RESOURCES } from '../sim/state';
import { Modal } from './Modal';
import { duration, SEASON_NEWS } from './text';

/** What happened while the player was away (SPEC section 13). */
export function AwayModal({ report, close }: { report: AwayReport; close: () => void }) {
  const gains = RESOURCES.filter((res) => Math.floor(report.gained[res]) > 0);
  const nights =
    report.nights === 0
      ? ''
      : report.nights === 1
        ? ', and a night passed'
        : `, and ${report.nights} nights passed`;
  return (
    <Modal title="While you were away" close={close} action="Carry on">
      <p>
        {duration(report.seconds)} went by{nights}.
      </p>
      {gains.length ? (
        <ul class="gains">
          {gains.map((res) => (
            <li key={res}>
              <strong>+{Math.floor(report.gained[res])}</strong> {res}
            </li>
          ))}
        </ul>
      ) : (
        <p>Nothing was made. Buildings with a helper keep working while you are away.</p>
      )}
      {report.season && <p>{SEASON_NEWS[report.season]}</p>}
      {report.eaten >= 1 && (
        <p>
          Your people ate {Math.floor(report.eaten)} food
          {report.hungry ? '. It ran out, so work is slower until there is more.' : '.'}
        </p>
      )}
      {INSIGHTS.filter((i) => report.learned.includes(i.id)).map((i) => (
        <p key={i.id} class="hint">
          {i.toast}
        </p>
      ))}
    </Modal>
  );
}
