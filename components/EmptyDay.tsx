import { primary, secondary, title } from './ui';

type Props = { date: string; canCopy: boolean; onAdd: () => void; onCopy: () => void };

export function EmptyDay({ date, canCopy, onAdd, onCopy }: Props) {
  return (
    <>
      <div className="text-base text-mute">{date}</div>
      <svg viewBox="0 0 600 600" aria-hidden="true" className="min-h-0 w-full flex-1">
        <circle cx="300" cy="300" r="260" fill="none" stroke="#4A4840" strokeWidth="56" strokeDasharray="4 30" />
        <circle cx="300" cy="300" r="56" fill="#FF5A1F" />
      </svg>
      <div className="flex flex-col gap-3">
        <h1 className={title}>A blank day.</h1>
        <p className="text-lg leading-snug text-mute">Leave it open, or give one thing a place.</p>
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" className={primary} onClick={onAdd}>Add first block</button>
        {canCopy && <button type="button" className={secondary} onClick={onCopy}>Copy yesterday</button>}
      </div>
    </>
  );
}
