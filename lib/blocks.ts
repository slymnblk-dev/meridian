import { DAY } from './time';

export type Block = { id: string; name: string; start: number; length: number };
export type Draft = Omit<Block, 'id'>;

const ranges = ({ start, length }: Draft): [number, number][] =>
  start + length <= DAY ? [[start, start + length]] : [[start, DAY], [0, start + length - DAY]];

export const overlaps = (a: Draft, b: Draft) =>
  ranges(a).some(([s, e]) => ranges(b).some(([s2, e2]) => s < e2 && s2 < e));

export const clashes = (draft: Draft, blocks: Block[], ignoreId?: string) =>
  blocks.filter((b) => b.id !== ignoreId && overlaps(draft, b));

export const sortBlocks = (blocks: Block[]) => [...blocks].sort((a, b) => a.start - b.start);

export const isAt = (block: Block, minute: number) => minute >= block.start && minute < block.start + block.length;

/** What is left this morning of yesterday's blocks that ran past midnight. */
export const carriedOver = (yesterday: Block[]) =>
  yesterday.filter((b) => b.start + b.length > DAY).map((b) => ({ ...b, start: 0, length: b.start + b.length - DAY }));

/** The block running now. With overlaps, the one that started last wins. */
export const currentBlock = (blocks: Block[], minute: number) =>
  blocks
    .filter((b) => isAt(b, minute))
    .sort((a, b) => b.start - a.start)[0];

export const minutesLeft = (block: Block, minute: number) => block.start + block.length - minute;

export const nextBlock = (blocks: Block[], minute: number) =>
  sortBlocks(blocks).find((b) => b.start > minute);

/** The first quarter hour at or after `from` where the block fits before midnight without overlapping. */
export function freeStart(blocks: Block[], from: number, length: number) {
  const first = Math.ceil(from / 15) * 15;
  for (let start = first; start + length <= DAY; start += 15)
    if (!clashes({ name: '', start, length }, blocks).length) return start;
  return first % DAY;
}

/** Like freeStart, but says when nothing fits before `until`. */
export function slotFor(blocks: Block[], from: number, length: number, until: number) {
  for (let start = Math.ceil(from / 15) * 15; start + length <= until; start += 15)
    if (!clashes({ name: '', start, length }, blocks).length) return start;
  return null;
}

/** Free stretches of at least 15 minutes between waking and sleeping, from `from` on. */
export function gaps(blocks: Block[], wake: number, sleep: number, from: number) {
  const until = sleep > wake ? sleep : DAY;
  let cursor = Math.max(wake, Math.ceil(from / 15) * 15);
  const free: Draft[] = [];
  const add = (end: number) => { if (end - cursor >= 15) free.push({ name: '', start: cursor, length: end - cursor }); };
  for (const b of sortBlocks(blocks)) {
    add(Math.min(b.start, until));
    cursor = Math.max(cursor, b.start + b.length);
  }
  add(until);
  return free;
}

export const names = (blocks: Block[]) => {
  const all = blocks.map((b) => b.name);
  return all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`;
};
