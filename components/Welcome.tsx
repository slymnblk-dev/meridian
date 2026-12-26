'use client';
import { useState } from 'react';
import { formatTime } from '@/lib/time';
import { primary, title } from './ui';

export function Welcome({ onDone }: { onDone: (wake: number, sleep: number) => void }) {
  const [wake, setWake] = useState(420);
  const [sleep, setSleep] = useState(1380);
  const awake = sleep - wake;
  const sliders = [
    { label: 'I wake at', value: wake, set: setWake, min: 240, max: 720 },
    { label: 'I sleep at', value: sleep, set: setSleep, min: 1140, max: 1410 },
  ];
  return (
    <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col justify-between gap-4 px-8 pt-10 pb-8">
      <h1 className={title}>When does<br />your sun rise<span className="text-accent">?</span></h1>
      <svg viewBox="0 0 600 600" role="img" aria-label={`${awake / 60} hours awake`} className="w-full">
        <g fill="none" strokeWidth="56" transform="rotate(90 300 300)">
          <circle cx="300" cy="300" r="260" stroke="#34332F" />
          <circle cx="300" cy="300" r="260" stroke="#FF5A1F" pathLength={1440} strokeDasharray={`${awake} ${1440 - awake}`} strokeDashoffset={-wake} />
        </g>
        <text x="300" y="322" textAnchor="middle" fill="#F3F0E8" style={{ fontSize: 120, fontWeight: 800, letterSpacing: -5 }}>{awake / 60}</text>
        <text x="300" y="382" textAnchor="middle" fill="#A8A49A" style={{ fontSize: 32 }}>hours awake</text>
      </svg>
      <div className="flex flex-col gap-4 text-lg font-semibold">
        {sliders.map((s) => (
          <label key={s.label} className="flex flex-col gap-1"><span>{s.label}<br />{formatTime(s.value)}</span>
            <input type="range" min={s.min} max={s.max} step={30} value={s.value} onChange={(e) => s.set(Number(e.target.value))} className="h-11 w-full accent-accent" />
          </label>
        ))}
      </div>
      <button type="button" className={primary} onClick={() => onDone(wake, sleep)}>Draw my day</button>
    </main>
  );
}
