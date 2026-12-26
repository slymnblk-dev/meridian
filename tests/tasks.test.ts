import { describe, expect, it } from 'vitest';
import { gaps, names, slotFor, type Block } from '../lib/blocks';
import { blocksOn, initialState, parseState, reducer, type State } from '../lib/store';
import { listed, nextLength, type Task } from '../lib/tasks';

const day = '2026-12-26';
const block: Block = { id: 'a', name: 'Calls', start: 600, length: 60 };
const task: Task = { id: 't', name: 'Bank', length: 30, day, block: 'a' };
const on = (blocks: Block[]) => (d: string) => (d === day ? blocks : []);

describe('to do list', () => {
  it('hides a task while its block runs and returns it when the block is over', () => {
    expect(listed([task], on([block]), day, 630)).toEqual([]);
    expect(listed([task], on([block]), day, 660)).toEqual([task]);
  });
  it('returns the task when the block is gone or from an earlier day', () => {
    expect(listed([task], on([]), day, 0)).toEqual([task]);
    expect(listed([task], on([block]), '2026-12-27', 0)).toEqual([task]);
  });
  it('keeps it in a block that runs past midnight', () => {
    expect(listed([task], on([{ ...block, start: 1410 }]), '2026-12-27', 10)).toEqual([]);
  });
  it('shows ticks from the list only on the day', () => {
    const done: Task = { id: 'x', name: 'X', length: 30, done: day };
    expect(listed([done], on([]), day, 0)).toEqual([done]);
    expect(listed([done], on([]), '2026-12-27', 0)).toEqual([]);
  });
  it('cycles lengths', () => expect([30, 60, 90, 120].map(nextLength)).toEqual([60, 90, 120, 30]));
});

describe('free time', () => {
  it('finds gaps between waking and sleeping', () => {
    expect(gaps([block], 420, 1380, 0).map((g) => [g.start, g.length])).toEqual([[420, 180], [660, 720]]);
    expect(gaps([block], 420, 1380, 1375)).toEqual([]);
  });
  it('says when nothing fits', () => {
    expect(slotFor([block], 600, 30, 690)).toBe(660);
    expect(slotFor([block], 600, 60, 690)).toBeNull();
  });
  it('lists names', () => expect(names([block, { ...block, name: 'B' }, { ...block, name: 'C' }])).toBe('Calls, B and C'));
});

describe('store', () => {
  it('loads older data without tasks', () => {
    const old = { ...initialState, tasks: undefined };
    expect(parseState(JSON.stringify(old)).tasks).toEqual([]);
  });
  it('keeps tasks when a repeating block becomes a one-off', () => {
    let s: State = reducer(initialState, { type: 'save', day, id: 'a', draft: block, repeat: 'daily' });
    s = reducer(s, { type: 'addTask', task });
    s = reducer(s, { type: 'save', day, id: 'a', draft: block, repeat: 'once' });
    expect(s.tasks[0].block).toBe(blocksOn(s, day)[0].id);
  });
});
