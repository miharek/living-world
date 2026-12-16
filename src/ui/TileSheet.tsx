import type { Signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { GATHER } from '../balance';
import type { Action } from '../sim/actions';
import { BUILDINGS, canBuild, staffed, type BuildingId } from '../sim/buildings';
import { cannotExplore, exploreCost } from '../sim/explore';
import type { Resource, State } from '../sim/state';
import { key, revealed, terrain } from '../sim/world';
import { amounts, capital } from './text';

type Tile = { x: number; y: number };

interface Props {
  state: Signal<State>;
  tile: Signal<Tile | null>;
  /** Why the last move was refused, if it was. */
  notice: Signal<string | null>;
  act: (action: Action) => void;
  close: () => void;
}

/** The bottom sheet for the selected tile (SPEC section 17). */
export function TileSheet({ state, tile, notice, act, close }: Props) {
  const t = tile.value;
  if (!t) return null;
  const s = state.value;
  const land = revealed(s);
  const index = s.buildings.findIndex((b) => b.x === t.x && b.y === t.y);
  let title: string;
  let body;
  if (!land.has(key(t.x, t.y))) {
    title = 'Unknown land';
    const why = cannotExplore(s, t.x, t.y);
    body = (
      <>
        <button
          class="primary"
          disabled={why !== null}
          onClick={() => act({ type: 'explore', ...t })}
        >
          Explore here · {exploreCost(t.x, t.y)} supplies
        </button>
        {why && <p class="why">{why}</p>}
      </>
    );
  } else if (index >= 0) {
    const type = s.buildings[index]!.type;
    title = BUILDINGS[type].name;
    body = (
      <BuildingInfo
        key={key(t.x, t.y)}
        type={type}
        working={staffed(s)[index]!}
        tile={t}
        act={act}
      />
    );
  } else {
    const kind = terrain(s, t.x, t.y);
    title = capital(kind);
    const gives: Partial<Record<Resource, number>> | undefined =
      GATHER[kind as keyof typeof GATHER];
    const fits = (Object.keys(BUILDINGS) as BuildingId[]).filter((id) =>
      BUILDINGS[id].placedOn.includes(kind),
    );
    body = (
      <>
        {gives && (
          <button class="primary" onClick={() => act({ type: 'gather', ...t })}>
            Gather {amounts(gives)}
          </button>
        )}
        {fits.length > 0 && (
          <ul class="build-row" aria-label="Buildings">
            {fits.map((id) => {
              const why = canBuild(s, id, t.x, t.y, land);
              return (
                <li key={id}>
                  <button
                    class="build"
                    disabled={why !== null}
                    onClick={() => act({ type: 'build', building: id, ...t })}
                  >
                    <strong>{BUILDINGS[id].name}</strong>
                    <span>{amounts(BUILDINGS[id].cost)}</span>
                    {why && <span class="why">{why}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </>
    );
  }
  return (
    <section class="card tile-sheet" aria-label={title} data-tile={key(t.x, t.y)}>
      <header>
        <h2>{title}</h2>
        <button class="close" aria-label="Close" onClick={close}>
          ×
        </button>
      </header>
      {body}
      <p class="note" aria-live="polite">
        {notice.value}
      </p>
    </section>
  );
}

function BuildingInfo(props: {
  type: BuildingId;
  working: boolean;
  tile: Tile;
  act: Props['act'];
}) {
  const { type, working, tile, act } = props;
  const def = BUILDINGS[type];
  const [sure, setSure] = useState(false);
  const refund = Object.fromEntries(
    Object.entries(def.cost).map(([res, n]) => [res, Math.floor(n / 2)]),
  );
  let status: string;
  if (def.workers) {
    status = working ? `Working · ${amounts(def.produces)} a minute` : 'Needs a helper';
  } else if (def.homes) status = `Home for ${def.homes} helpers`;
  else status = `Adds ${def.storage} to every cap`;
  return (
    <>
      <p class="status">{status}</p>
      {sure ? (
        <button class="secondary" onClick={() => act({ type: 'remove', ...tile })}>
          Remove and get back {amounts(refund)}
        </button>
      ) : (
        <button class="secondary" onClick={() => setSure(true)}>
          Remove
        </button>
      )}
    </>
  );
}
