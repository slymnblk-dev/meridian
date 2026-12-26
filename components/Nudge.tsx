'use client';
import { useEffect } from 'react';
import { chime } from '@/lib/chime';
import { formatTime } from '@/lib/time';

export function Nudge({ name, start, sound, onDismiss }: { name: string; start: number; sound: boolean; onDismiss: () => void }) {
  useEffect(() => { if (sound) chime(); }, [name, start, sound]);
  return (
    <div role="alert" className="mx-auto flex w-full max-w-[390px] flex-none lg:fixed lg:inset-x-4 lg:bottom-6 lg:z-10 items-center gap-3 rounded-[28px] bg-raised py-2 pr-2 pl-5">
      <span className="min-w-0 flex-1 truncate">{name} at {formatTime(start)}</span>
      <button type="button" className="min-h-11 cursor-pointer rounded-[22px] bg-accent px-4 font-extrabold text-on-accent" onClick={onDismiss}>OK</button>
    </div>
  );
}
