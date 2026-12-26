import { sortBlocks, type Block } from '@/lib/blocks';
import { formatTime } from '@/lib/time';
import { SheetHeader } from './SheetHeader';
import { primary } from './ui';

type Props = { blocks: Block[]; skipped: string[]; onSkip: (id: string) => void; onAdd: () => void; onClose: () => void };

export function TomorrowScreen({ blocks, skipped, onSkip, onAdd, onClose }: Props) {
  const n = blocks.filter((b) => !skipped.includes(b.id)).length;
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4">
      <div className="flex min-h-0 flex-col gap-6">
        <SheetHeader heading="Tomorrow" onClose={onClose} />
        <p className="text-lg leading-snug text-mute">{blocks.length ? 'Your blocks are ready. Tap to skip one.' : 'Nothing planned yet. Add a block, or set one to repeat.'}</p>
        <div className="flex min-h-0 flex-col gap-1 overflow-y-auto">
          {sortBlocks(blocks).map((b) => {
            const on = !skipped.includes(b.id);
            return (
              <button key={b.id} type="button" aria-pressed={on} onClick={() => onSkip(b.id)}
                className={`flex min-h-16 flex-none cursor-pointer items-center justify-between gap-3 rounded-[18px] px-5 text-left text-lg font-semibold ${on ? 'bg-raised' : 'text-[#8f8b81]'}`}>
                <span className="min-w-0 break-words">{b.name}</span><span className="text-sm">{on ? formatTime(b.start) : 'Skipped'}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="min-h-[52px] flex-none cursor-pointer rounded-[26px] border-2 border-dashed border-[#4a4840] font-semibold" onClick={onAdd}>+ Add a block</button>
      </div>
      <button type="button" className={primary} onClick={onClose}>{n ? `Set ${n} ${n === 1 ? 'block' : 'blocks'}` : 'Leave it blank'}</button>
    </div>
  );
}
