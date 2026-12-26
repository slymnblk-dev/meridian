import type { Mood } from '@/lib/store';
import { primary } from './ui';

type Props = { hours: number; mood?: Mood; onMood: (m: Mood) => void; onWeek: () => void };

export function DoneScreen({ hours, mood, onMood, onWeek }: Props) {
  return (
    <>
      <div className="text-base font-extrabold">Day complete</div>
      <div>
        <div className="text-[min(176px,42vw)] leading-[.85] font-extrabold tracking-[-0.06em] text-accent">{hours.toFixed(1)}</div>
        <div className="text-[28px] font-extrabold">hours of real focus</div>
      </div>
      <div className="flex flex-col gap-3 text-lg font-semibold">
        <div>How did today feel?</div>
        <div className="flex gap-2">
          {(['Heavy', 'Okay', 'Light'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={mood === m} onClick={() => onMood(m)}
              className={`h-[60px] flex-1 cursor-pointer rounded-[30px] border-2 text-base font-extrabold ${mood === m ? 'border-accent bg-accent text-on-accent' : 'border-[#4a4840]'}`}>{m}</button>
          ))}
        </div>
      </div>
      <button type="button" className={primary} onClick={onWeek}>See my week</button>
    </>
  );
}
