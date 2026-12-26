import type { ReactNode } from 'react';
import { currentBlock, minutesLeft, sortBlocks, type Block } from '@/lib/blocks';
import { formatLeft, formatTime } from '@/lib/time';
import { usePlay } from '@/lib/usePlay';
import type { Go } from '@/lib/view';
import { Dial } from './Dial';
import { Logo } from './Logo';

type Props = { blocks: Block[]; listed: Block[]; minute: number; date: string; focusing: boolean; onFocus: () => void; go: Go; panel: ReactNode };

export function Desktop({ blocks, listed, minute, date, focusing, onFocus, go, panel }: Props) {
  const play = usePlay(minute);
  const now = currentBlock(blocks, play.shown);
  const editable = now && listed.some((b) => b.id === now.id) ? now.id : undefined;
  const link = 'min-h-11 cursor-pointer';
  const pill = 'min-h-[52px] cursor-pointer rounded-[26px] px-7 text-base font-extrabold';
  return (
    <div className="flex min-h-dvh">
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-14 py-10">
        <header className="flex flex-wrap items-center justify-between gap-6">
          <Logo />
          <div className="flex flex-wrap items-center gap-6 text-base text-mute">
            <span>{date}</span>
            {editable && <button type="button" className={link} onClick={() => go({ name: 'edit', id: editable })}>Edit block</button>}
            <button type="button" className={link} onClick={() => go({ name: 'tomorrow' })}>Tomorrow</button>
            <button type="button" className={link} onClick={() => go({ name: 'todo' })}>To do</button>
            <button type="button" className={link} onClick={() => go({ name: 'week' })}>Week</button>
            <button type="button" className={link} onClick={() => go({ name: 'settings' })}>Settings</button>
            <button type="button" className="min-h-11 cursor-pointer rounded-[22px] bg-accent px-5 font-extrabold text-on-accent" onClick={() => go({ name: 'add' })}>New block</button>
          </div>
        </header>
        <div className="flex flex-1 flex-wrap items-center gap-12">
          <section className="flex min-w-0 flex-[1_1_240px] flex-col gap-5">
            {now && <p className="text-base font-semibold text-mute">{play.moved ? 'At' : 'Now'} · {formatTime(now.start)} to {formatTime(now.start + now.length)}</p>}
            <h1 className="line-clamp-3 break-words text-[72px] leading-[.95] font-extrabold tracking-[-0.04em]">{now?.name ?? 'Open time'}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={`${pill} bg-accent text-on-accent`} onClick={play.toggle}>{play.playing ? 'Pause' : 'Play my day'}</button>
              <button type="button" className={`${pill} bg-raised`} onClick={onFocus}>{focusing ? 'Back to focus' : 'Start focus'}</button>
            </div>
            {now && <p className="text-base text-mute">{formatLeft(minutesLeft(now, play.shown))} left</p>}
          </section>
          <section className="flex flex-[2_1_360px] flex-col items-center gap-4">
            <div className="w-full max-w-[600px]"><Dial blocks={blocks} minute={play.shown} activeId={now?.id} ticks /></div>
            <label className="flex w-full max-w-[520px] flex-col gap-1 text-center text-base text-mute">Drag to move the sun
              <input type="range" min={0} max={1425} step={15} value={play.shown} onChange={(e) => play.scrub(Number(e.target.value))} className="h-11 w-full accent-accent" />
            </label>
            {play.moved && <button type="button" className="min-h-11 cursor-pointer font-extrabold text-accent" onClick={play.reset}>Back to now</button>}
          </section>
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
