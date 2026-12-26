import { describe, expect, it } from 'vitest';
import { freeStart, type Block } from '@/lib/blocks';

const at = (start: number, length: number): Block => ({ id: `${start}`, name: 'x', start, length });

describe('next free spot', () => {
  it('rounds up to the next quarter hour on an empty day', () => expect(freeStart([], 811, 60)).toBe(825));
  it('starts after the blocks in the way', () => expect(freeStart([at(825, 60), at(885, 30)], 811, 60)).toBe(915));
  it('uses a gap only if the block fits', () => {
    const blocks = [at(900, 60), at(990, 60)];
    expect(freeStart(blocks, 900, 30)).toBe(960);
    expect(freeStart(blocks, 900, 60)).toBe(1050);
  });
  it('falls back to now when the day is full', () => expect(freeStart([at(0, 1440)], 811, 60)).toBe(825));
});
