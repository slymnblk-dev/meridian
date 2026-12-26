import { describe, expect, it } from 'vitest';
import { elapsed, end, finishIfDue, newFocus, pause, resume } from '@/lib/focus';
import { blocksOn, initialState, parseState, reducer, type State } from '@/lib/store';
import { hoursOn, weekKeys } from '@/lib/week';

const draft = { name: 'Run', start: 420, length: 30 };
const add = (repeat: 'daily' | 'weekdays' | 'weekly', day = '2026-12-25'): State =>
  reducer(initialState, { type: 'save', day, id: 'r', draft, repeat }); // 25 Dec 2026 is a Friday

describe('repeats', () => {
  it('follows daily, weekdays and weekly', () => {
    expect(blocksOn(add('daily'), '2026-12-26')).toHaveLength(1);
    expect(blocksOn(add('daily'), '2026-12-24')).toHaveLength(0);
    expect(blocksOn(add('weekdays'), '2026-12-26')).toHaveLength(0);
    expect(blocksOn(add('weekdays'), '2026-12-28')).toHaveLength(1);
    expect(blocksOn(add('weekly'), '2027-01-01')).toHaveLength(1);
    expect(blocksOn(add('weekly'), '2026-12-31')).toHaveLength(0);
  });
  it('delete skips one day only, and undo brings it back', () => {
    const s = reducer(add('daily'), { type: 'remove', day: '2026-12-26', id: 'r' });
    expect(blocksOn(s, '2026-12-26')).toHaveLength(0);
    expect(blocksOn(s, '2026-12-27')).toHaveLength(1);
    const back = reducer(s, { type: 'restore', day: '2026-12-26', block: { ...draft, id: 'r' } });
    expect(blocksOn(back, '2026-12-26')).toHaveLength(1);
  });
  it('setting Once ends the series but keeps earlier days', () => {
    const s = reducer(add('daily'), { type: 'save', day: '2026-12-27', id: 'r', draft, repeat: 'once' });
    expect(blocksOn(s, '2026-12-26')).toHaveLength(1);
    expect(blocksOn(s, '2026-12-27')).toHaveLength(1);
    expect(blocksOn(s, '2026-12-28')).toHaveLength(0);
  });
  it('turns a one-off into a repeat without doubling it', () => {
    let s = reducer(initialState, { type: 'save', day: '2026-12-25', id: 'r', draft, repeat: 'once' });
    s = reducer(s, { type: 'save', day: '2026-12-25', id: 'r', draft, repeat: 'daily' });
    expect(blocksOn(s, '2026-12-25')).toHaveLength(1);
  });
});

describe('focus', () => {
  it('keeps time by the clock and stops while paused', () => {
    const f = resume(newFocus('f', 'Work'), 0);
    expect(elapsed(f, 90_000)).toBe(90);
    expect(elapsed(pause(f, 90_000), 900_000)).toBe(90);
  });
  it('finishes a timer that ran out while closed', () => {
    const due = finishIfDue(resume(newFocus('f', 'Work'), 0), 9_000_000);
    expect(due?.focus.done).toBe(1500);
    expect(due?.at).toBe(1_500_000);
  });
  it('counts a session once, and undo removes it', () => {
    const f = end(resume(newFocus('f', 'Work'), 0), 600_000);
    let s = reducer(initialState, { type: 'focus', focus: f, day: '2026-12-26' });
    s = reducer(s, { type: 'focus', focus: f, day: '2026-12-26' });
    expect(hoursOn(s.sessions, '2026-12-26')).toBeCloseTo(1 / 6);
    s = reducer(s, { type: 'focus', focus: { ...f, status: 'active' }, day: '2026-12-26' });
    expect(s.sessions).toHaveLength(0);
  });
});

describe('saved data', () => {
  it('loads phase 1 data unchanged', () => {
    const old = { version: 1, welcomed: true, wake: 400, sleep: 1300, days: { a: [{ id: 'x', ...draft }] } };
    const s = parseState(JSON.stringify(old));
    expect(s).toMatchObject(old);
    expect(s.repeats).toEqual([]);
    expect(s.settings.nudge).toBe(true);
  });
  it('lists Monday to Sunday', () => expect(weekKeys('2026-12-27')[0]).toBe('2026-12-21'));
});
