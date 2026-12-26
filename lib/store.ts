import type { Block, Draft } from './blocks';
import { dateKey } from './time';

export type State = {
  version: 1;
  welcomed: boolean;
  wake: number;
  sleep: number;
  days: Record<string, Block[]>;
};

export const STORAGE_KEY = 'meridian.v1';
export const initialState: State = { version: 1, welcomed: false, wake: 420, sleep: 1380, days: {} };

export type Action =
  | { type: 'welcome'; wake: number; sleep: number }
  | { type: 'add'; day: string; block: Block }
  | { type: 'update'; day: string; id: string; draft: Draft }
  | { type: 'remove'; day: string; id: string }
  | { type: 'setDay'; day: string; blocks: Block[] };

export function reducer(state: State, action: Action): State {
  if (action.type === 'welcome') return { ...state, welcomed: true, wake: action.wake, sleep: action.sleep };
  const list = state.days[action.day] ?? [];
  const next =
    action.type === 'add' ? [...list, action.block]
    : action.type === 'update' ? list.map((b) => (b.id === action.id ? { ...action.draft, id: b.id } : b))
    : action.type === 'remove' ? list.filter((b) => b.id !== action.id)
    : action.blocks;
  return { ...state, days: { ...state.days, [action.day]: next } };
}

const isBlock = (b: unknown): b is Block => {
  const x = b as Block;
  return !!x && typeof x.id === 'string' && typeof x.name === 'string' && Number.isFinite(x.start) && x.length > 0;
};

/** Never crashes on damaged data: bad entries are dropped. */
export function parseState(raw: string | null): State {
  try {
    const data = JSON.parse(raw ?? '') as Partial<State>;
    if (data.version !== 1) return initialState;
    const days = Object.fromEntries(
      Object.entries(data.days ?? {}).map(([k, v]) => [k, Array.isArray(v) ? v.filter(isBlock) : []]),
    );
    return { ...initialState, ...data, days };
  } catch {
    return initialState;
  }
}

export const yesterdayOf = (state: State, now: Date) => state.days[dateKey(now, -1)] ?? [];
