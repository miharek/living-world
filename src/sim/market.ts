import { TRADE } from '../balance';
import { level, staffed } from './buildings';
import { caps } from './economy';
import { known, type Resource, type State } from './state';

/** What a lot fetches at the best market with its helpers at work; 0 with none at work. */
export function tradeRate(state: State): number {
  const working = staffed(state);
  return Math.max(
    0,
    ...state.buildings.map((b, i) =>
      b.type === 'market' && working[i]
        ? TRADE.gets[Math.min(level(b), TRADE.gets.length) - 1]!
        : 0,
    ),
  );
}

/** Why a lot of `give` cannot be traded for `get` now, or null if it can. */
export function cannotTrade(state: State, give: Resource, get: Resource): string | null {
  if (!state.buildings.some((b) => b.type === 'market')) return 'Build a market to trade';
  const rate = tradeRate(state);
  if (rate === 0) return 'The market needs a helper';
  if (give === get) return 'Choose two different stores';
  for (const res of [give, get])
    if (!known(state, res)) return `Your people do not know ${res} yet`;
  if (state.resources[give] < TRADE.lot) return `A trade takes ${TRADE.lot} ${give}`;
  // Refused rather than lost: what would not fit is never thrown away.
  if (state.resources[get] + rate > caps(state)[get]) return `The ${get} stores are full`;
  return null;
}

/** Trades one lot; call only when `cannotTrade` says it can be done. */
export function trade(state: State, give: Resource, get: Resource): State {
  const r = state.resources;
  return {
    ...state,
    resources: { ...r, [give]: r[give] - TRADE.lot, [get]: r[get] + tradeRate(state) },
  };
}
