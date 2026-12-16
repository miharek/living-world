import type { Signal } from '@preact/signals';
import type { Action } from '../sim/actions';
import type { AwayReport } from '../sim/explore';
import type { State } from '../sim/state';
import { AwayModal } from './AwayModal';
import { TileSheet } from './TileSheet';
import { Toasts } from './Toasts';
import { TopBar } from './TopBar';

interface Props {
  name: string;
  state: Signal<State>;
  selected: Signal<{ x: number; y: number } | null>;
  notice: Signal<string | null>;
  report: Signal<AwayReport | null>;
  toasts: Signal<string[]>;
  act: (action: Action) => void;
}

/** Everything on top of the scene. */
export function Game({ name, state, selected, notice, report, toasts, act }: Props) {
  return (
    <>
      <TopBar name={name} state={state} />
      <Toasts toasts={toasts} />
      <TileSheet
        state={state}
        tile={selected}
        notice={notice}
        act={act}
        close={() => (selected.value = null)}
      />
      {report.value && <AwayModal report={report.value} close={() => (report.value = null)} />}
    </>
  );
}
