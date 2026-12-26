import { currentBlock, minutesLeft, nextBlock, type Block } from '@/lib/blocks';
import { formatLeft, formatTime } from '@/lib/time';
import type { Go } from '@/lib/view';
import { Dial } from './Dial';
import { Logo } from './Logo';
import { primary, title } from './ui';

export function Home({ blocks, minute, go }: { blocks: Block[]; minute: number; go: Go }) {
  const now = currentBlock(blocks, minute);
  const next = nextBlock(blocks, minute);
  const sub = now
    ? `${formatLeft(minutesLeft(now, minute))} left.${next ? ` ${next.name} next.` : ''}`
    : next ? `${next.name} at ${formatTime(next.start)}.` : '';
  return (
    <>
      <Logo />
      <Dial blocks={blocks} minute={minute} activeId={now?.id} />
      <div className="flex flex-col gap-2">
        <h1 className={`${title} break-words line-clamp-2`}>{now?.name ?? 'Open time'}</h1>
        <p className="text-lg text-mute">{sub}</p>
      </div>
      <button type="button" className={primary} onClick={() => go({ name: 'add' })}>New block</button>
    </>
  );
}
