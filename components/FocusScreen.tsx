'use client';
import { useState } from 'react';
import { elapsed, end, extend, newFocus, pause, resume, type Focus } from '@/lib/focus';
import { useNow } from '@/lib/useNow';
import { primary, secondary, title } from './ui';

const nowMs = () => Date.now();

type Props = { focus: Focus; newId: () => string; save: (f: Focus | null) => void; leave: () => void };

export function FocusScreen({ focus, newId, save, leave }: Props) {
  const now = useNow(250).getTime();
  const [asking, setAsking] = useState(false);
  const done = elapsed(focus, now);
  const left = focus.total - done;
  const running = focus.since !== null;
  const two = (n: number) => String(n).padStart(2, '0');
  const face = (
    <>
      <div className="text-base font-semibold">{focus.name}</div>
      <div className="text-[min(176px,45vw,24dvh)] leading-[.82] font-extrabold tracking-[-0.06em]">
        <div>{two(Math.floor(left / 60))}</div><div>{two(left % 60)}</div>
      </div>
      <div className="pb-[88px]" />
    </>
  );
  const layer = 'absolute inset-0 flex flex-col justify-between px-8 py-10';
  const minutes = Math.floor(done / 60);
  const sheet =
    focus.status === 'finished' ? { head: 'Well done.', sub: `${Math.round(focus.total / 60)} minutes of focus.`, a: 'Start another', b: 'Add 5 more minutes',
      onA: () => save(newFocus(newId(), focus.name)), onB: () => save(resume(extend(focus), nowMs())) }
    : focus.status === 'ended' ? { head: 'Stopped.', sub: `${minutes} minutes counted.`, a: 'Start a new one', b: 'Undo',
      onA: () => save(newFocus(newId(), focus.name)), onB: () => save({ ...focus, status: 'active' }) }
    : asking ? { head: 'End early?', sub: `${minutes} minutes will still count.`, a: 'Keep going', b: 'End focus',
      onA: () => setAsking(false), onB: () => { setAsking(false); save(end(focus, nowMs())); } }
    : null;
  return (
    <main className="relative mx-auto h-dvh max-w-[430px] overflow-hidden">
      <div className={layer}>{face}</div>
      <div aria-hidden="true" className={`${layer} bg-accent text-on-accent transition-[clip-path] duration-1000 ease-linear`} style={{ clipPath: `inset(${100 - (done / focus.total) * 100}% 0 0 0)` }}>{face}</div>
      {sheet ? (
        <div role="status" className="absolute inset-0 flex flex-col justify-end gap-3 bg-bg px-8 pt-10 pb-8">
          <div className="flex flex-1 flex-col justify-center gap-4"><h1 className={title}>{sheet.head}</h1><p className="text-xl leading-snug text-mute">{sheet.sub}</p></div>
          <button type="button" className={primary} onClick={sheet.onA}>{sheet.a}</button>
          <button type="button" className={secondary} onClick={sheet.onB}>{sheet.b}</button>
          {!asking && <button type="button" className="min-h-11 cursor-pointer text-mute" onClick={() => { save(null); leave(); }}>Back home</button>}
        </div>
      ) : (
        <>
          <button type="button" className="absolute top-7 right-6 min-h-11 cursor-pointer rounded-[22px] bg-raised px-5 text-base font-semibold text-ink"
            onClick={() => { if (done > 0) setAsking(true); else { save(null); leave(); } }}>End</button>
          <div className="absolute inset-x-8 bottom-8 flex gap-3">
            <button type="button" className="h-[60px] flex-1 cursor-pointer rounded-[30px] bg-ink text-lg font-extrabold text-on-accent"
              onClick={() => save(running ? pause(focus, nowMs()) : resume(focus, nowMs()))}>{running ? 'Pause' : done ? 'Resume' : 'Start focus'}</button>
            <button type="button" className="h-[60px] w-24 cursor-pointer rounded-[30px] bg-on-accent text-base font-extrabold text-ink" onClick={() => save(extend(focus))}>+5 min</button>
          </div>
        </>
      )}
    </main>
  );
}
