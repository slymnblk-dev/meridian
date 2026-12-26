import type { Session } from './focus';
import { dateFromKey, dateKey } from './time';

/** Monday to Sunday of the week that holds the given day. */
export const weekKeys = (today: string) => {
  const d = dateFromKey(today);
  const monday = -((d.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => dateKey(d, monday + i));
};

export const hoursOn = (sessions: Session[], day: string) =>
  sessions.filter((s) => s.day === day).reduce((sum, s) => sum + s.seconds, 0) / 3600;

export function insight(hours: number[], picked: number) {
  const best = Math.max(...hours);
  if (!best) return 'Nothing yet this week. One focus session starts it.';
  if (!hours[picked]) return 'No focus time on this day. Rest counts too.';
  if (hours[picked] === best) return 'Your best day this week.';
  return `${(best - hours[picked]).toFixed(1)} hours less than your best day.`;
}
