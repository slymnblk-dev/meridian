'use client';
import { useState } from 'react';
import { clashes, type Block, type Draft } from '@/lib/blocks';
import { formatTime, wrap } from '@/lib/time';
import { chip, primary, title } from './ui';

type Props = {
  heading: string; initial: Draft; blocks: Block[]; ignoreId?: string; saveLabel: string;
  onSave: (draft: Draft) => void; onClose: () => void; onDelete?: () => void;
};

const label = (m: number) => (m < 60 ? `${m}m` : `${m / 60}h`);

export function BlockForm({ heading, initial, blocks, ignoreId, saveLabel, onSave, onClose, onDelete }: Props) {
  const [draft, setDraft] = useState(initial);
  const set = (part: Partial<Draft>) => setDraft((d) => ({ ...d, ...part }));
  const hits = clashes(draft, blocks, ignoreId);
  const lengths = [...new Set([30, 60, 90, 120, initial.length])].sort((a, b) => a - b);
  const name = draft.name.trim();
  const step = 'size-[52px] cursor-pointer rounded-full bg-raised text-2xl';
  return (
    <form className="flex flex-1 flex-col justify-between gap-4" onSubmit={(e) => { e.preventDefault(); if (name) onSave({ ...draft, name }); }}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h1 className={title}>{heading}</h1>
          <button type="button" className="min-h-11 cursor-pointer text-mute" onClick={onClose}>Close</button>
        </div>
        <label className="flex flex-col gap-2 text-base text-mute">Name
          <input value={draft.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} placeholder="What is it for?" className="h-[60px] rounded-[18px] bg-card px-5 text-xl text-ink" />
        </label>
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Start earlier" className={step} onClick={() => set({ start: wrap(draft.start - 15) })}>−</button>
          <div aria-live="polite" className="text-[72px] font-extrabold tracking-[-0.04em]">{formatTime(draft.start)}</div>
          <button type="button" aria-label="Start later" className={step} onClick={() => set({ start: wrap(draft.start + 15) })}>+</button>
        </div>
        <div className="flex gap-2">
          {lengths.map((l) => <button key={l} type="button" aria-pressed={draft.length === l} className={chip(draft.length === l)} onClick={() => set({ length: l })}>{label(l)}</button>)}
        </div>
        <p role="status" className={`min-h-[52px] text-lg leading-snug ${hits.length ? 'text-warn' : 'text-mute'}`}>
          {hits.length ? `Overlaps ${hits.map((h) => h.name).join(' and ')}. You can still save it.` : 'This time is free.'}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <button type="submit" className={primary}>{name ? saveLabel : 'Name it first'}</button>
        {onDelete && <button type="button" className="min-h-[52px] cursor-pointer text-base font-extrabold text-warn" onClick={onDelete}>Delete block</button>}
      </div>
    </form>
  );
}
