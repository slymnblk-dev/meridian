'use client';
import { useState } from 'react';
import type { Task } from '@/lib/tasks';
import { formatLeft, formatTime } from '@/lib/time';
import { Check } from './TaskRow';
import { TaskInput } from './TaskInput';
import { primary, title } from './ui';

export type Spot = { start: number; tomorrow: boolean } | null;

type Props = {
  tasks: Task[]; spotFor: (length: number) => Spot; onAdd: (name: string) => void; onToggle: (id: string) => void;
  onLength: (task: Task) => void; onRemove: (task: Task) => void; onPlace: (task: Task, spot: NonNullable<Spot>) => void; onClose: () => void;
};

export function TodoScreen({ tasks, spotFor, onAdd, onToggle, onLength, onRemove, onPlace, onClose }: Props) {
  const [picked, setPicked] = useState<string>();
  const open = tasks.filter((t) => !t.done);
  const selected = open.find((t) => t.id === picked) ?? open[0];
  const spot = selected ? spotFor(selected.length) : null;
  const when = spot && `${spot.tomorrow ? 'tomorrow ' : ''}at ${formatTime(spot.start)}`;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className={title}>To do<span className="text-accent">.</span></h1>
        <button type="button" aria-label="Close" className="size-11 cursor-pointer rounded-full bg-raised text-2xl" onClick={onClose}>×</button>
      </div>
      <TaskInput placeholder="Type a task, press Enter" onAdd={onAdd} className="h-[60px] w-full flex-none rounded-[18px] bg-raised px-5 text-lg text-ink" />
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        {tasks.map((t) => (
          <div key={t.id} className={`flex min-h-[72px] flex-none items-center gap-2 border-b border-raised pr-1 ${t.id === selected?.id ? 'rounded-2xl bg-card' : ''}`}>
            <Check task={t} onToggle={() => onToggle(t.id)} />
            <button type="button" aria-pressed={t.id === selected?.id} onClick={() => setPicked(t.id)}
              className={`min-h-11 min-w-0 flex-1 cursor-pointer break-words text-left text-lg font-semibold ${t.done ? 'line-through opacity-60' : ''}`}>{t.name}</button>
            {t.id === selected?.id && <button type="button" aria-label={`Delete ${t.name}`} className="size-11 flex-none cursor-pointer text-xl text-mute" onClick={() => onRemove(t)}>×</button>}
            <button type="button" aria-label={`Length of ${t.name}: ${formatLeft(t.length)}. Change`} onClick={() => onLength(t)}
              className="min-h-11 flex-none cursor-pointer rounded-[22px] bg-raised px-3.5 text-sm font-extrabold">{formatLeft(t.length)}</button>
          </div>
        ))}
        {!tasks.length && <p className="pt-6 text-center text-lg text-mute">Nothing to do. Type one above.</p>}
      </div>
      {selected && (
        <div className="flex flex-none flex-col gap-3">
          <p className="text-center text-base text-mute">{when ? `Next free time: ${when.replace('at ', '')}` : 'No free time today or tomorrow. Try a shorter length.'}</p>
          {spot && <button type="button" aria-label={`Put “${selected.name}” ${when}`} className={`${primary} flex items-center justify-center gap-1.5 px-5`} onClick={() => onPlace(selected, spot)}>
              <span>Put</span>{spot.tomorrow ? <span>it</span> : <span className="min-w-0 truncate">“{selected.name}”</span>}<span className="flex-none">{when}</span>
            </button>}
        </div>
      )}
    </div>
  );
}
