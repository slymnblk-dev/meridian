'use client';
import { useState } from 'react';
import type { Session } from '@/lib/focus';
import { dateFromKey } from '@/lib/time';
import { hoursOn, weekKeys } from '@/lib/week';

const num = (h: number) => Number(h.toFixed(1));

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex-1 rounded-3xl bg-card px-5 py-4">
      <div className="text-[28px] font-extrabold">{value}</div>
      <div className="text-sm text-mute">{label}</div>
    </div>
  );
}

export function WeekScreen({ sessions, today }: { sessions: Session[]; today: string }) {
  const keys = weekKeys(today);
  const hours = keys.map((k) => hoursOn(sessions, k));
  const [sel, setSel] = useState(keys.indexOf(today));
  const top = Math.max(...hours);
  const best = Math.max(top, 1);
  const name = (k: string, weekday: 'long' | 'short') => dateFromKey(k).toLocaleDateString('en-GB', { weekday });
  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="text-base font-semibold text-mute">{keys[sel] === today ? 'Today' : name(keys[sel], 'long')}</div>
        <div className="text-[128px] leading-[.95] font-extrabold tracking-[-0.06em]">{hours[sel].toFixed(1)}</div>
        <div className="text-xl font-semibold">hours of real focus</div>
      </div>
      <div className="flex min-h-40 flex-1 gap-1.5">
        {keys.map((k, i) => (
          <button key={k} type="button" aria-pressed={i === sel} aria-label={`${name(k, 'long')}, ${hours[i].toFixed(1)} hours`} onClick={() => setSel(i)}
            className="flex min-w-0 flex-1 cursor-pointer flex-col items-stretch justify-end gap-2">
            <span className="text-[13px] text-mute">{num(hours[i]) || ''}</span>
            <span className={`block rounded-3xl transition-colors ${i === sel ? 'bg-accent' : 'bg-[#34332f]'}`} style={{ height: `calc(12px + ${(hours[i] / best) * 70}%)` }} />
            <span className={`text-sm font-semibold ${k === today ? 'text-accent' : ''}`}>{name(k, 'short')}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Stat value={`${num(hours.reduce((a, b) => a + b, 0))} h`} label="This week" />
        <Stat value={num(top) ? name(keys[hours.indexOf(top)], 'short') : '–'} label="Best day" />
      </div>
    </>
  );
}
