import type { ReactNode } from 'react';
import { currentBlock, minutesLeft, sortBlocks, type Block } from '@/lib/blocks';
import { formatLeft, formatTime } from '@/lib/time';
import type { Go } from '@/lib/view';
import { Dial } from './Dial';
import { Logo } from './Logo';

type Props = { blocks: Block[]; listed: Block[]; minute: number; date: string; go: Go; panel: ReactNode };

export function Desktop({ blocks, listed, minute, date, go, panel }: Props) {
  const now = currentBlock(blocks, minute);
  return (
    <div className="flex min-h-dvh">
      <main className="flex flex-1 flex-col gap-6 px-14 py-10">
        <header className="flex items-center justify-between gap-6">
          <Logo />
          <div className="flex items-center gap-6 text-base text-mute">
            <span>{date}</span>
            <button type="button" className="min-h-11 cursor-pointer rounded-[22px] bg-accent px-5 font-extrabold text-on-accent" onClick={() => go({ name: 'add' })}>New block</button>
          </div>
        </header>
        <div className="flex flex-1 flex-wrap items-center gap-12">
          <section className="flex min-w-0 flex-[1_1_240px] flex-col gap-5">
            <h1 className="line-clamp-3 break-words text-[72px] leading-[.95] font-extrabold tracking-[-0.04em]">{now?.name ?? 'Open time'}</h1>
            {now && <p className="text-xl text-mute">{formatTime(now.start)} to {formatTime(now.start + now.length)} · {formatLeft(minutesLeft(now, minute))} left</p>}
          </section>
          <section className="flex flex-[2_1_360px] justify-center"><div className="w-full max-w-[600px]"><Dial blocks={blocks} minute={minute} activeId={now?.id} ticks /></div></section>
          {!panel && (
            <nav aria-label="Today's blocks" className="flex flex-[1_1_220px] flex-col gap-1">
              {sortBlocks(listed).map((b) => (
                <button key={b.id} type="button" onClick={() => go({ name: 'edit', id: b.id })} className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl px-5 text-left font-semibold ${b.id === now?.id ? 'bg-ink text-on-accent' : ''}`}>
                  <span className="min-w-0 break-words">{b.name}</span><span className="font-normal">{formatTime(b.start)}</span>
                </button>
              ))}
              {!listed.length && <p className="text-mute">A blank day. Add your first block.</p>}
            </nav>
          )}
        </div>
      </main>
      {panel && <aside className="flex w-[520px] flex-none flex-col bg-panel px-12 py-10">{panel}</aside>}
    </div>
  );
}
