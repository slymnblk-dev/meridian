import type { Block } from '@/lib/blocks';
import { DAY, formatTime } from '@/lib/time';

type Props = { blocks: Block[]; minute: number; activeId?: string; ticks?: boolean; date?: string };

export function Dial({ blocks, minute, activeId, ticks, date }: Props) {
  const r = ticks ? 240 : 260;
  const width = ticks ? 44 : 56;
  return (
    <svg viewBox="0 0 600 600" role="img" aria-label={`24 hour dial, ${formatTime(minute)}`} className="w-full max-h-[40dvh] flex-none lg:max-h-none">
      <g fill="none" strokeWidth={width} transform="rotate(90 300 300)">
        <circle cx="300" cy="300" r={r} stroke="#27261F" />
        {blocks.map((b, i) => (
          <circle key={b.id} cx="300" cy="300" r={r} pathLength={DAY}
            stroke={b.id === activeId ? '#FF5A1F' : i % 2 ? '#34332F' : '#4A4840'}
            strokeDasharray={`${Math.max(b.length - 4, 1)} ${DAY - Math.max(b.length - 4, 1)}`}
            strokeDashoffset={-b.start} />
        ))}
      </g>
      {ticks && <circle cx="300" cy="300" r="196" fill="none" stroke="#F3F0E8" strokeOpacity=".35" strokeWidth="8" strokeDasharray="1 50.3" />}
      <g transform={`rotate(${(minute / DAY) * 360 - 180} 300 300)`}>
        <circle cx="300" cy={300 - r} r="17" fill="#F3F0E8" />
      </g>
      {date && (
        <g fill="#A8A49A" textAnchor="middle" style={{ fontSize: 26, fontWeight: 600 }}>
          <text x="300" y="106">12</text><text x="500" y="309">18</text><text x="300" y="512">00</text><text x="100" y="309">06</text>
        </g>
      )}
      <text x="300" y={date ? 332 : 338} textAnchor="middle" fill="#F3F0E8" style={{ fontSize: ticks || date ? 108 : 120, fontWeight: 800, letterSpacing: -6 }}>
        {formatTime(minute)}
      </text>
      {ticks && <text x="300" y="384" textAnchor="middle" fill="#A8A49A" style={{ fontSize: 20 }}>{minute >= 420 && minute < 1110 ? 'daylight' : 'night'}</text>}
      {date && <text x="300" y="378" textAnchor="middle" fill="#A8A49A" style={{ fontSize: 28 }}>{date}</text>}
    </svg>
  );
}
