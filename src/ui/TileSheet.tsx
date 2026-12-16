import type { Signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { GATHER } from '../balance';
import type { Action } from '../sim/actions';
import { BUILDINGS, canBuild, staffed, type BuildingId } from '../sim/buildings';
import { cannotExplore, exploreCost } from '../sim/explore';
import { boost, unlocked } from '../sim/insights';
import { caps, hunger } from '../sim/economy';
import { FIND_NAMES, findGifts, findHere, type FindId } from '../sim/finds';
import { season, type Season } from '../sim/time';
import { SEASON_FACTORS } from '../balance';
import type { Resource, State } from '../sim/state';
import { key, revealed, terrain } from '../sim/world';
import { amounts, capital, num } from './text';

type Tile = { x: number; y: number };

/** Why a find can't be searched now: only a full store stops it on explored land. */
function searchBlocked(s: State, find: FindId, t: Tile): string | null {
  const cap = caps(s);
  const full = Object.keys(findGifts(find, t.x, t.y)).find(
    (res) => s.resources[res as Resource] >= cap,
  );
  return full ? `${capital(full)} storage is full` : null;
}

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
        factor={boost(s, s.buildings[index]!)}
        now={season(s)}
        work={hunger(s)}
        tile={t}
        act={act}
      />
    );
  } else if (findHere(s, t.x, t.y)) {
    const find = findHere(s, t.x, t.y)!;
    title = FIND_NAMES[find];
    const why = searchBlocked(s, find, t);
    body = (
      <>
        <p class="status">
          Something lies here on the {terrain(s, t.x, t.y)}. Search it before you build.
        </p>
        <button
          class="primary"
          disabled={why !== null}
          onClick={() => act({ type: 'search', ...t })}
        >
          Search · {amounts(findGifts(find, t.x, t.y))}
        </button>
        {why && <p class="why">{why}</p>}
      </>
    );
  } else {
    const kind = terrain(s, t.x, t.y);
    title = capital(kind);
    const gives: Partial<Record<Resource, number>> | undefined =
      GATHER[kind as keyof typeof GATHER];
    // Only what has been discovered: the player never sees a list of what exists.
    const fits = (Object.keys(BUILDINGS) as BuildingId[]).filter(
      (id) => BUILDINGS[id].placedOn.includes(kind) && unlocked(s, id),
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
  factor: number;
  now: Season;
  work: number;
  tile: Tile;
  act: Props['act'];
}) {
  const { type, working, tile, act, now, work } = props;
  const seasonal: number = (SEASON_FACTORS[now] as Partial<Record<BuildingId, number>>)[type] ?? 1;
  const factor = props.factor * seasonal;
  const def = BUILDINGS[type];
  const [sure, setSure] = useState(false);
  const refund = Object.fromEntries(
    Object.entries(def.cost).map(([res, n]) => [res, Math.floor(n / 2)]),
  );
  let status: string;
  const made = Object.fromEntries(
    Object.entries(def.produces).map(([res, n]) => [
      res,
      num(n * factor * (res === 'food' ? 1 : work)),
    ]),
  );
  if (def.workers) {
    status = working ? `Working · ${amounts(made)} a minute` : 'Needs a helper';
    if (working && factor > 1) status += `, ${num((factor - 1) * 100)}% more than usual`;
    if (working && factor < 1) status += `, ${num((1 - factor) * 100)}% less in ${now}`;
    if (working && work < 1 && !def.produces.food) status += '. Slower while food is out';
  } else if (def.homes) status = `Home for ${def.homes} helpers`;
  else if (def.storage) status = `Adds ${def.storage} to every cap`;
  else status = 'A light at night';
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
