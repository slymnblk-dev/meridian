'use client';
import { useState, type ReactNode } from 'react';
import { gaps, sortBlocks, type Block, type Draft } from '@/lib/blocks';
import { tasksIn, type Task } from '@/lib/tasks';
import { formatLeft, formatTime } from '@/lib/time';
import type { Go } from '@/lib/view';
import { BlockTasks } from './BlockTasks';
import { row, title } from './ui';

type Props = {
  blocks: Block[]; shown: Block[]; activeId?: string; minute: number; wake: number; sleep: number; day: string; tasks: Task[];
  onToggle: (id: string) => void; onAdd: (name: string, block: string) => void; onFocus: () => void; go: Go;
};

const Time = ({ at }: { at: number }) => <span className="w-11 flex-none text-sm font-normal text-mute">{formatTime(at)}</span>;

export function DayRiver({ blocks, shown, activeId, minute, wake, sleep, day, tasks, onToggle, onAdd, onFocus, go }: Props) {
  const [picked, setPicked] = useState<string>();
  const [earlier, setEarlier] = useState(false);
  const sorted = sortBlocks(blocks);
  const isPast = (b: Block) => b.id !== activeId && b.start + b.length <= minute;
  const past = sorted.filter(isPast);
  const ahead = sorted.filter((b) => !isPast(b));
  // With nothing running, the next block opens so it is easy to spot.
  const open = picked ?? activeId ?? ahead[0]?.id;
  const free: (Draft & { id?: string })[] = gaps(shown, wake, sleep, minute);
  const rows = sortBlocks([...ahead, ...free.map((g) => ({ ...g, id: '' }))]);

  const block = (b: Block): ReactNode => {
    const own = tasksIn(tasks, day, b.id);
    const done = own.filter((t) => t.done).length;
    if (b.id !== open) return (
      <button key={b.id} type="button" aria-expanded={false} onClick={() => setPicked(b.id)} className={`${row} cursor-pointer text-left ${isPast(b) ? 'opacity-45' : ''}`}>
        <Time at={b.start} />
        <span className="min-w-0 flex-1 break-words">{b.name}</span>
        <span className="flex-none text-sm font-normal text-mute">{own.length ? `${done} of ${own.length}` : formatLeft(b.length)}</span>
      </button>
    );
    return (
      <div key={b.id} className="my-2 flex flex-none flex-col gap-4 rounded-[32px] bg-accent p-6 text-on-accent">
        <button type="button" aria-expanded onClick={() => setPicked('')} className="flex cursor-pointer flex-col gap-4 text-left">
          <span className="flex justify-between gap-3 text-sm font-semibold">
            <span>{formatTime(b.start)} to {formatTime(b.start + b.length)}</span>
            {own.length > 0 && <span>{done} of {own.length} done</span>}
          </span>
          <span className="break-words text-[34px] leading-none font-extrabold tracking-tight">{b.name}</span>
        </button>
        <BlockTasks tasks={own} onToggle={onToggle} onAdd={(name) => onAdd(name, b.id)} />
        <div className="flex gap-3">
          {b.id === activeId && <button type="button" onClick={onFocus} className="min-h-12 cursor-pointer rounded-3xl bg-on-accent px-6 font-extrabold text-ink">Start focus</button>}
          <button type="button" onClick={() => go({ name: 'edit', id: b.id })} className="min-h-12 cursor-pointer rounded-3xl border-2 border-on-accent px-6 font-extrabold">Edit</button>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className={title}>Today<span className="text-accent">.</span></h1>
        <div className="flex items-center gap-5">
          <button type="button" className="min-h-11 cursor-pointer text-base text-mute" onClick={() => go({ name: 'todo' })}>To do</button>
          <button type="button" aria-label="New block" className="size-11 cursor-pointer rounded-full bg-raised text-2xl" onClick={() => go({ name: 'add' })}>+</button>
        </div>
      </div>
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        {past.length > 0 && (
          <button type="button" aria-expanded={earlier} onClick={() => setEarlier(!earlier)} className="min-h-11 flex-none cursor-pointer self-start text-sm font-semibold text-mute">
            {past.length} earlier {earlier ? '⌃' : '⌄'}
          </button>
        )}
        {earlier && past.map(block)}
        {rows.map((b) => (b.id ? block(b as Block) : (
          <button key={`free-${b.start}`} type="button" onClick={() => go({ name: 'add', start: b.start, length: Math.min(60, b.length) })} className={`${row} cursor-pointer text-left text-mute`}>
            <Time at={b.start} />
            <span>+ Free for {formatLeft(b.length)}</span>
          </button>
        )))}
      </div>
    </>
  );
}
