'use client';
import { useState, type ReactNode } from 'react';
import { gaps, sortBlocks, type Block, type Draft } from '@/lib/blocks';
import { tasksIn, type Task } from '@/lib/tasks';
import { formatLength, formatTime } from '@/lib/time';
import type { Go } from '@/lib/view';
import { BlockTasks } from './BlockTasks';
import { title } from './ui';

type Props = {
  blocks: Block[]; shown: Block[]; activeId?: string; minute: number; wake: number; sleep: number; day: string; tasks: Task[];
  onToggle: (id: string) => void; onAdd: (name: string, block: string) => void; onFocus: () => void; go: Go;
};

function Slot({ time, children }: { time: number; children: ReactNode }) {
  return (
    <div className="flex flex-none gap-3">
      <span className="w-11 flex-none pt-3 text-sm text-mute">{formatTime(time)}</span>
      {children}
    </div>
  );
}

export function DayRiver({ blocks, shown, activeId, minute, wake, sleep, day, tasks, onToggle, onAdd, onFocus, go }: Props) {
  const [picked, setPicked] = useState<string>();
  const open = picked ?? activeId;
  const free: (Draft & { id?: string })[] = gaps(shown, wake, sleep, minute);
  const rows = sortBlocks([...blocks, ...free.map((g) => ({ ...g, id: '' }))]);
  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <h1 className={title}>Today<span className="text-accent">.</span></h1>
        <div className="flex items-center gap-4">
          <button type="button" className="min-h-11 cursor-pointer text-base text-mute" onClick={() => go({ name: 'todo' })}>To do</button>
          <button type="button" aria-label="New block" className="size-11 cursor-pointer rounded-full bg-raised text-2xl" onClick={() => go({ name: 'add' })}>+</button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
        {rows.map((b) => {
          if (!b.id) return (
            <Slot key={`free-${b.start}`} time={b.start}>
              <button type="button" onClick={() => go({ name: 'add', start: b.start, length: Math.min(60, b.length) })}
                className="min-h-12 flex-1 cursor-pointer rounded-[18px] border-2 border-dashed border-[#4a4840] text-sm font-semibold text-mute">
                Free {formatLength(b.length)} · tap to add
              </button>
            </Slot>
          );
          const on = b.id === open;
          const own = tasksIn(tasks, day, b.id);
          const count = own.length ? `${own.filter((t) => t.done).length} of ${own.length}${on ? ' done' : ''}` : formatLength(b.length);
          const past = b.start + b.length <= minute;
          return (
            <Slot key={b.id} time={b.start}>
              <div className={`min-w-0 flex-1 px-4 py-1 ${on ? 'rounded-3xl bg-accent pb-4 text-on-accent' : `rounded-[18px] bg-card ${past ? 'opacity-45' : ''}`}`}>
                <button type="button" aria-expanded={on} onClick={() => setPicked(on ? '' : b.id)} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 text-left">
                  <span className={`min-w-0 break-words font-extrabold ${on ? 'text-[22px]' : 'text-lg'}`}>{b.name}</span>
                  <span className={`flex-none text-sm ${on ? 'font-semibold' : 'text-mute'}`}>{count}</span>
                </button>
                {on && (
                  <>
                    <BlockTasks tasks={own} onToggle={onToggle} onAdd={(name) => onAdd(name, b.id)} />
                    <div className="mt-2 flex gap-2">
                      {b.id === activeId && <button type="button" onClick={onFocus} className="min-h-11 cursor-pointer rounded-[22px] bg-on-accent px-5 font-extrabold text-ink">Start focus</button>}
                      <button type="button" onClick={() => go({ name: 'edit', id: b.id })} className="min-h-11 cursor-pointer rounded-[22px] border-2 border-on-accent px-5 font-extrabold">Edit</button>
                    </div>
                  </>
                )}
              </div>
            </Slot>
          );
        })}
      </div>
    </>
  );
}
