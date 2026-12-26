import { describe, expect, it } from 'vitest';
import { carriedOver, clashes, currentBlock, minutesLeft, nextBlock, type Block } from '@/lib/blocks';
import { initialState, parseState, reducer } from '@/lib/store';
import { dateKey, formatLeft, formatTime } from '@/lib/time';

const work: Block = { id: 'w', name: 'Work', start: 510, length: 210 };
const sleep: Block = { id: 's', name: 'Sleep', start: 1380, length: 480 };

describe('time', () => {
  it('formats and wraps', () => {
    expect(formatTime(1500)).toBe('01:00');
    expect(formatLeft(105)).toBe('1 h 45 min');
    expect(formatLeft(60)).toBe('1 h');
  });
  it('moves across month and year', () => expect(dateKey(new Date(2027, 0, 1), -1)).toBe('2026-12-31'));
});

describe('blocks', () => {
  it('handles a block past midnight', () => {
    const morning = carriedOver([work, sleep]);
    expect(currentBlock(morning, 60)?.id).toBe('s');
    expect(minutesLeft(morning[0], 60)).toBe(360);
    expect(currentBlock([sleep], 60)).toBeUndefined();
    expect(clashes({ name: 'x', start: 30, length: 30 }, [sleep])).toHaveLength(1);
  });
  it('allows touching blocks and ignores itself', () => {
    expect(clashes({ name: 'x', start: 720, length: 60 }, [work])).toHaveLength(0);
    expect(clashes(work, [work], 'w')).toHaveLength(0);
  });
  it('finds the next block', () => expect(nextBlock([work, sleep], 600)?.id).toBe('s'));
});

describe('store', () => {
  it('adds, updates and removes without touching other days', () => {
    let s = reducer(initialState, { type: 'save', day: 'a', id: 'w', draft: work, repeat: 'once' });
    s = reducer(s, { type: 'save', day: 'b', id: 's', draft: sleep, repeat: 'once' });
    s = reducer(s, { type: 'save', day: 'a', id: 'w', draft: { name: 'New', start: 0, length: 30 }, repeat: 'once' });
    expect(s.days.a).toEqual([{ id: 'w', name: 'New', start: 0, length: 30 }]);
    s = reducer(s, { type: 'remove', day: 'a', id: 'w' });
    expect(s.days.a).toEqual([]);
    expect(s.days.b).toEqual([sleep]);
  });
  it('survives damaged data', () => {
    expect(parseState('nonsense')).toEqual(initialState);
    expect(parseState(null)).toEqual(initialState);
    expect(parseState(JSON.stringify({ version: 1, days: { a: [work, { id: 1 }] } })).days.a).toEqual([work]);
  });
});
