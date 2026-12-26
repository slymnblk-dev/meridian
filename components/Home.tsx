import { currentBlock, minutesLeft, nextBlock, type Block } from '@/lib/blocks';
import { formatLeft, formatTime } from '@/lib/time';
import type { Go } from '@/lib/view';
import { Dial } from './Dial';
import { Logo } from './Logo';
import { primary, title } from './ui';

type Props = { blocks: Block[]; minute: number; focusing: boolean; dayDone: boolean; onFocus: () => void; go: Go };

export function Home({ blocks, minute, focusing, dayDone, onFocus, go }: Props) {
  const now = currentBlock(blocks, minute);
  const next = nextBlock(blocks, minute);
  const sub = now
    ? `${formatLeft(minutesLeft(now, minute))} left.${next ? ` ${next.name} next.` : ''}`
    : next ? `${next.name} at ${formatTime(next.start)}.` : '';
  const link = 'min-h-11 cursor-pointer text-base text-mute';
  return (
    <>
      <div className="flex items-center justify-between">
        <Logo />
        <span className="flex gap-5">
          <button type="button" className={link} onClick={() => go({ name: 'tomorrow' })}>Tomorrow</button>
          <button type="button" className={link} onClick={() => go({ name: 'settings' })}>Settings</button>
        </span>
      </div>
      <Dial blocks={blocks} minute={minute} activeId={now?.id} />
      <div className="flex flex-col gap-2">
        <h1 className={`${title} break-words line-clamp-2`}>{now?.name ?? 'Open time'}</h1>
        <p className="text-lg text-mute">{sub}</p>
        {dayDone && <button type="button" className="min-h-11 cursor-pointer self-start font-extrabold text-accent" onClick={() => go({ name: 'done' })}>See how today went</button>}
      </div>
      <div className="flex gap-3">
        <button type="button" className={`${primary} flex-1`} onClick={onFocus}>{focusing ? 'Back to focus' : 'Start focus'}</button>
        <button type="button" aria-label="New block" className="size-[60px] flex-none cursor-pointer rounded-full bg-raised text-3xl" onClick={() => go({ name: 'add' })}>+</button>
      </div>
    </>
  );
}
