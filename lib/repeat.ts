import type { Block } from './blocks';
import { dateFromKey } from './time';

export type Repeat = 'once' | 'daily' | 'weekdays' | 'weekly';
export type Rule = Block & { kind: Exclude<Repeat, 'once'>; from: string; until?: string; weekday: number };

export const weekdayOf = (key: string) => dateFromKey(key).getDay();

export function occursOn(rule: Rule, key: string) {
  if (key < rule.from || (rule.until && key > rule.until)) return false;
  const day = weekdayOf(key);
  if (rule.kind === 'daily') return true;
  if (rule.kind === 'weekdays') return day > 0 && day < 6;
  return day === rule.weekday;
}
