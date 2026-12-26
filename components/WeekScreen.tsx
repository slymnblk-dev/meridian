'use client';
import { useState } from 'react';
import type { Session } from '@/lib/focus';
import { dateFromKey } from '@/lib/time';
import { hoursOn, insight, weekKeys } from '@/lib/week';

export function WeekScreen({ sessions, today }: { sessions: Session[]; today: string }) {
  const keys = weekKeys(today);
  const hours = keys.map((k) => hoursOn(sessions, k));
  const [sel, setSel] = useState(keys.indexOf(today));
  const best = Math.max(...hours, 1);
  const name = (k: string, weekday: 'long' | 'short') => dateFromKey(k).toLocaleDateString('en-GB', { weekday });
  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="text-base font-semibold text-mute">{name(keys[sel], 'long')}</div>
        <div className="text-[128px] leading-[.9] font-extrabold tracking-[-0.06em]">{hours[sel].toFixed(1)}</div>
        <div className="text-xl font-semibold">hours of real focus</div>
      </div>
      <div className="flex min-h-0 flex-1 gap-1.5">
        {keys.map((k, i) => (
          <button key={k} type="button" aria-pressed={i === sel} aria-label={`${name(k, 'long')}, ${hours[i].toFixed(1)} hours`} onClick={() => setSel(i)}
            className="flex min-w-0 flex-1 cursor-pointer flex-col items-stretch justify-end gap-2">
            <span className={`block rounded-3xl transition-colors ${i === sel ? 'bg-accent' : 'bg-[#34332f]'}`} style={{ height: `calc(20px + ${(hours[i] / best) * 80}%)` }} />
            <span className="text-sm font-semibold">{name(k, 'short')}</span>
          </button>
        ))}
      </div>
      <p className="rounded-[28px] bg-card p-6 text-[22px] leading-snug font-semibold">{insight(hours, sel)}</p>
    </>
  );
}
