/** A focus timer stored as timestamps, so it stays right after the app is closed. */
export type Focus = {
  id: string; name: string; total: number; done: number; since: number | null;
  status: 'active' | 'ended' | 'finished';
  day?: string; block?: string;
};
export type Session = { id: string; day: string; seconds: number };

export const DEFAULT_SECONDS = 25 * 60;

export const newFocus = (id: string, name: string, from: { day?: string; block?: string } = {}): Focus =>
  ({ id, name, day: from.day, block: from.block, total: DEFAULT_SECONDS, done: 0, since: null, status: 'active' });

export const elapsed = (f: Focus, now: number) =>
  Math.min(f.total, Math.max(0, f.done + (f.since === null ? 0 : Math.floor((now - f.since) / 1000))));

export const resume = (f: Focus, now: number): Focus => ({ ...f, since: now, status: 'active' });
export const pause = (f: Focus, now: number): Focus => ({ ...f, done: elapsed(f, now), since: null });
export const end = (f: Focus, now: number): Focus => ({ ...pause(f, now), status: 'ended' });
export const extend = (f: Focus, seconds = 300): Focus => ({ ...f, total: f.total + seconds });

/** The finished version of a running timer whose time is up, with the moment it ran out. */
export function finishIfDue(f: Focus, now: number) {
  if (f.status !== 'active' || f.since === null || elapsed(f, now) < f.total) return null;
  return { focus: { ...f, done: f.total, since: null, status: 'finished' as const }, at: f.since + (f.total - f.done) * 1000 };
}
