'use client';
import { useState, type ReactNode } from 'react';
import { clashes, names, type Block, type Draft } from '@/lib/blocks';
import type { Repeat } from '@/lib/repeat';
import { formatTime, wrap } from '@/lib/time';
import { SheetHeader } from './SheetHeader';
import { chip, primary, smallChip } from './ui';

type Props = {
  heading: string; initial: Draft; blocksFor: (tomorrow: boolean) => Block[]; ignoreId?: string; saveLabel: string;
  initialRepeat?: Repeat; initialTomorrow?: boolean; pickDay?: boolean;
  suggest?: (tomorrow: boolean, length: number) => number;
  onSave: (draft: Draft, repeat: Repeat, tomorrow: boolean) => void; onClose: () => void; onDelete?: () => void; children?: ReactNode;
};

const label = (m: number) => (m < 60 ? `${m}m` : `${m / 60}h`);
const repeats: [Repeat, string][] = [['once', 'Once'], ['daily', 'Daily'], ['weekdays', 'Weekdays'], ['weekly', 'Weekly']];

export function BlockForm({ heading, initial, blocksFor, ignoreId, saveLabel, initialRepeat = 'once', initialTomorrow = false, pickDay, suggest, onSave, onClose, onDelete, children }: Props) {
  const [edited, setDraft] = useState(initial);
  const [moved, setMoved] = useState(false);
  const [repeat, setRepeat] = useState(initialRepeat);
  const [tomorrow, setTomorrow] = useState(initialTomorrow);
  // Until the time is changed by hand, it follows the next free spot.
  const draft = suggest && !moved ? { ...edited, start: suggest(tomorrow, edited.length) } : edited;
  const set = (part: Partial<Draft>) => setDraft((d) => ({ ...d, ...part }));
  const move = (by: number) => { setMoved(true); set({ start: wrap(draft.start + by) }); };
  const hits = clashes(draft, blocksFor(tomorrow), ignoreId);
  const lengths = [...new Set([30, 60, 90, 120, initial.length])].sort((a, b) => a - b);
  const name = draft.name.trim();
  const step = 'size-[52px] cursor-pointer rounded-full bg-raised text-2xl';
  return (
    <form className="flex flex-1 flex-col justify-between gap-4" onSubmit={(e) => { e.preventDefault(); if (name) onSave({ ...draft, name }, repeat, tomorrow); }}>
      <div className="flex flex-col gap-5">
        <SheetHeader heading={heading} onClose={onClose} />
        <label className="flex flex-col gap-2 text-base text-mute">Name
          <input value={draft.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} placeholder="What is it for?" className="h-[60px] rounded-[18px] bg-card px-5 text-xl text-ink" />
        </label>
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Start earlier" className={step} onClick={() => move(-15)}>−</button>
          <div aria-live="polite" className="text-[72px] font-extrabold tracking-[-0.04em]">{formatTime(draft.start)}</div>
          <button type="button" aria-label="Start later" className={step} onClick={() => move(15)}>+</button>
        </div>
        <div className="flex gap-2">
          {lengths.map((l) => <button key={l} type="button" aria-pressed={draft.length === l} className={chip(draft.length === l)} onClick={() => set({ length: l })}>{label(l)}</button>)}
        </div>
        {pickDay && (
          <div className="flex gap-2">
            {[false, true].map((t) => <button key={String(t)} type="button" aria-pressed={tomorrow === t} className={smallChip(tomorrow === t)} onClick={() => setTomorrow(t)}>{t ? 'Tomorrow' : 'Today'}</button>)}
          </div>
        )}
        <div className="flex gap-2">
          {repeats.map(([value, text]) => <button key={value} type="button" aria-pressed={repeat === value} className={smallChip(repeat === value)} onClick={() => setRepeat(value)}>{text}</button>)}
        </div>
        <p role="status" className={`min-h-[52px] text-lg leading-snug ${hits.length ? 'text-warn' : 'text-mute'}`}>
          {hits.length ? `Overlaps ${names(hits)}. You can still save it.` : 'This time is free.'}
          {initialRepeat !== 'once' && <span className="block text-sm text-mute">Changes apply to every repeat. Delete skips today only.</span>}
        </p>
        {children}
      </div>
      <div className="flex flex-col gap-2">
        <button type="submit" className={primary}>{name ? saveLabel : 'Name it first'}</button>
        {onDelete && <button type="button" className="min-h-[52px] cursor-pointer text-base font-extrabold text-warn" onClick={onDelete}>Delete block</button>}
      </div>
    </form>
  );
}
