import type { Block, Draft } from './blocks';
import type { Focus, Session } from './focus';
import { weekdayOf, occursOn, type Repeat, type Rule } from './repeat';
import type { Task } from './tasks';
import { dateFromKey, dateKey } from './time';

export type Mood = 'Heavy' | 'Okay' | 'Light';
export type Settings = { nudge: boolean; sounds: boolean; quietWeekends: boolean };
export type State = {
  version: 1;
  welcomed: boolean;
  wake: number;
  sleep: number;
  days: Record<string, Block[]>;
  repeats: Rule[];
  skipped: Record<string, string[]>;
  focus: Focus | null;
  sessions: Session[];
  moods: Record<string, Mood>;
  settings: Settings;
  tasks: Task[];
};

export const STORAGE_KEY = 'meridian.v1';
export const initialState: State = {
  version: 1, welcomed: false, wake: 420, sleep: 1380, days: {},
  repeats: [], skipped: {}, focus: null, sessions: [], moods: {},
  settings: { nudge: true, sounds: false, quietWeekends: false },
  tasks: [],
};

export type Action =
  | { type: 'welcome'; wake: number; sleep: number }
  | { type: 'save'; day: string; id: string; draft: Draft; repeat: Repeat }
  | { type: 'remove'; day: string; id: string }
  | { type: 'restore'; day: string; block: Block }
  | { type: 'setDay'; day: string; blocks: Block[] }
  | { type: 'skip'; day: string; id: string }
  | { type: 'focus'; focus: Focus | null; day: string }
  | { type: 'mood'; day: string; mood: Mood }
  | { type: 'setting'; key: keyof Settings }
  | { type: 'addTask'; task: Task }
  | { type: 'toggleTask'; id: string; today: string }
  | { type: 'taskLength'; id: string; length: number }
  | { type: 'placeTask'; id: string; day: string; block: string }
  | { type: 'removeTask'; id: string };

/** Every block planned on a day, skipped ones included. */
export const plannedOn = (state: State, day: string): Block[] => [
  ...(state.days[day] ?? []),
  ...state.repeats.filter((r) => occursOn(r, day)).map(({ id, name, start, length }) => ({ id, name, start, length })),
];

export const blocksOn = (state: State, day: string) =>
  plannedOn(state, day).filter((b) => !state.skipped[day]?.includes(b.id));

export const repeatOf = (state: State, id: string): Repeat => state.repeats.find((r) => r.id === id)?.kind ?? 'once';

function save(state: State, { day, id, draft, repeat }: Extract<Action, { type: 'save' }>): State {
  const list = state.days[day] ?? [];
  const rule = state.repeats.find((r) => r.id === id);
  const others = state.repeats.filter((r) => r.id !== id);
  const rest = list.filter((b) => b.id !== id);
  const withDay = (blocks: Block[]) => ({ ...state.days, [day]: blocks });
  if (repeat === 'once') {
    if (!rule) {
      const next = { ...draft, id };
      return { ...state, days: withDay(rest.length === list.length ? [...list, next] : list.map((b) => (b.id === id ? next : b))) };
    }
    // Stops the series from this day on; earlier days keep it.
    const until = dateKey(dateFromKey(day), -1);
    const once = `${id}-once`;
    const tasks = state.tasks.map((t) => (t.day === day && t.block === id ? { ...t, block: once } : t));
    return { ...state, tasks, repeats: [...others, { ...rule, until }], days: withDay([...list, { ...draft, id: once }]) };
  }
  const weekday = rule && rule.kind === repeat ? rule.weekday : weekdayOf(day);
  const next: Rule = { ...draft, id, kind: repeat, from: rule?.from ?? day, weekday };
  return { ...state, repeats: [...others, next], days: withDay(rest) };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'welcome': return { ...state, welcomed: true, wake: action.wake, sleep: action.sleep };
    case 'save': return save(state, action);
    case 'setDay': return { ...state, days: { ...state.days, [action.day]: action.blocks } };
    case 'remove': {
      if (state.repeats.some((r) => r.id === action.id)) return reducer(state, { type: 'skip', day: action.day, id: action.id });
      return { ...state, days: { ...state.days, [action.day]: (state.days[action.day] ?? []).filter((b) => b.id !== action.id) } };
    }
    case 'restore': {
      if (state.repeats.some((r) => r.id === action.block.id)) return reducer(state, { type: 'skip', day: action.day, id: action.block.id });
      return { ...state, days: { ...state.days, [action.day]: [...(state.days[action.day] ?? []), action.block] } };
    }
    case 'skip': {
      const list = state.skipped[action.day] ?? [];
      const next = list.includes(action.id) ? list.filter((i) => i !== action.id) : [...list, action.id];
      return { ...state, skipped: { ...state.skipped, [action.day]: next } };
    }
    case 'focus': {
      const f = action.focus;
      if (!f) return { ...state, focus: null };
      const sessions = state.sessions.filter((s) => s.id !== f.id);
      if (f.status !== 'active' && f.done > 0) sessions.push({ id: f.id, day: action.day, seconds: f.done });
      return { ...state, focus: f, sessions };
    }
    case 'addTask': return { ...state, tasks: [...state.tasks, action.task] };
    case 'toggleTask': return { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, done: t.done ? undefined : action.today } : t)) };
    case 'taskLength': return { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, length: action.length } : t)) };
    case 'placeTask': return { ...state, tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, day: action.day, block: action.block, done: undefined } : t)) };
    case 'removeTask': return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case 'mood': return { ...state, moods: { ...state.moods, [action.day]: action.mood } };
    case 'setting': return { ...state, settings: { ...state.settings, [action.key]: !state.settings[action.key] } };
  }
}

const isBlock = (b: unknown): b is Block => {
  const x = b as Block;
  return !!x && typeof x.id === 'string' && typeof x.name === 'string' && Number.isFinite(x.start) && x.length > 0;
};
const list = <T>(v: unknown, ok: (x: T) => boolean): T[] => (Array.isArray(v) ? (v as T[]).filter((x) => !!x && ok(x)) : []);
const record = (v: unknown) => Object.entries((v ?? {}) as Record<string, unknown>);

/** Never crashes on damaged or older data: bad entries are dropped, missing ones filled in. */
export function parseState(raw: string | null): State {
  try {
    const data = JSON.parse(raw ?? '') as Partial<State>;
    if (data.version !== 1) return initialState;
    const f = data.focus;
    return {
      ...initialState, ...data,
      days: Object.fromEntries(record(data.days).map(([k, v]) => [k, list<Block>(v, isBlock)])),
      repeats: list<Rule>(data.repeats, (r) => isBlock(r) && ['daily', 'weekdays', 'weekly'].includes(r.kind) && typeof r.from === 'string'),
      skipped: Object.fromEntries(record(data.skipped).map(([k, v]) => [k, list<string>(v, (x) => typeof x === 'string')])),
      sessions: list<Session>(data.sessions, (s) => typeof s.day === 'string' && s.seconds > 0),
      moods: { ...data.moods },
      tasks: list<Task>(data.tasks, (t) => typeof t.id === 'string' && typeof t.name === 'string' && t.length > 0),
      focus: f && typeof f.id === 'string' && f.total > 0 && Number.isFinite(f.done) ? f : null,
      settings: { ...initialState.settings, ...data.settings },
    };
  } catch {
    return initialState;
  }
}
