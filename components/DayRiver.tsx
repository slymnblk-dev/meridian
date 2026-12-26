'use client';
import { useState } from 'react';
import { sortBlocks, type Block } from '@/lib/blocks';
import { formatTime } from '@/lib/time';
import type { Go } from '@/lib/view';
import { title } from './ui';

export function DayRiver({ blocks, activeId, go }: { blocks: Block[]; activeId?: string; go: Go }) {
  const [picked, setPicked] = useState<string>();
  const sorted = sortBlocks(blocks);
  const open = picked ?? activeId ?? sorted[0]?.id;
  return (
    <>
      <div className="flex items-end justify-between">
        <h1 className={title}>Today flows<span className="text-accent">.</span></h1>
        <button type="button" aria-label="New block" className="size-11 cursor-pointer rounded-full bg-raised text-2xl" onClick={() => go({ name: 'add' })}>+</button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {sorted.map((b, i) => {
          const on = b.id === open;
          return (
            <div key={b.id} style={{ flex: `${on ? 4 : 1} 0 auto` }}
              className={`flex min-h-[64px] flex-col justify-center px-6 py-2 transition-all duration-500 ${on ? 'rounded-[40px] bg-accent text-on-accent' : `rounded-[18px] ${i % 2 ? 'bg-card' : 'bg-raised'}`}`}>
              <button type="button" aria-expanded={on} onClick={() => setPicked(b.id)} className="flex min-h-11 w-full cursor-pointer items-baseline justify-between gap-3 text-left">
                <span className={`min-w-0 break-words font-extrabold tracking-tight ${on ? 'text-[34px]' : 'text-xl'}`}>{b.name}</span>
                <span className="text-sm">{formatTime(b.start)}</span>
              </button>
              {on && <button type="button" onClick={() => go({ name: 'edit', id: b.id })} className="mt-3 min-h-11 cursor-pointer self-start rounded-[22px] bg-on-accent px-6 text-base font-extrabold text-ink">Edit block</button>}
            </div>
          );
        })}
      </div>
    </>
  );
}
