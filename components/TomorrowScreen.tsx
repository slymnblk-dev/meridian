import { sortBlocks, type Block } from '@/lib/blocks';
import { formatTime } from '@/lib/time';
import { SheetHeader } from './SheetHeader';
import { primary, secondary } from './ui';

type Props = { blocks: Block[]; skipped: string[]; copyable: Block[]; onCopy: () => void; onSkip: (id: string) => void; onAdd: () => void; onClose: () => void };

const copyText = (n: number) => `Copy today (${n} ${n === 1 ? 'block' : 'blocks'})`;
const dashed = 'min-h-[52px] flex-none cursor-pointer rounded-[26px] border-2 border-dashed border-[#4a4840] font-semibold';

export function TomorrowScreen({ blocks, skipped, copyable, onCopy, onSkip, onAdd, onClose }: Props) {
  const n = blocks.filter((b) => !skipped.includes(b.id)).length;
  const preview = !blocks.length && copyable.length > 0;
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4">
      <div className="flex min-h-0 flex-col gap-5">
        <SheetHeader heading="Tomorrow" onClose={onClose} />
        <p className="text-lg leading-snug text-mute">{blocks.length ? 'Your blocks are ready. Tap to skip one.' : preview ? 'Start from today, or add one block.' : 'Nothing planned yet. Add a block, or set one to repeat.'}</p>
        <div className="flex min-h-0 flex-col gap-1 overflow-y-auto">
          {preview && sortBlocks(copyable).map((b) => (
            <div key={b.id} className="flex min-h-[60px] flex-none items-center justify-between gap-3 rounded-[18px] bg-card px-5 text-lg font-semibold text-mute">
              <span className="min-w-0 break-words">{b.name}</span><span className="text-sm">{formatTime(b.start)}</span>
            </div>
          ))}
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
        {!preview && <button type="button" className={dashed} onClick={onAdd}>+ Add a block</button>}
        {!preview && copyable.length > 0 && <button type="button" className={dashed} onClick={onCopy}>{copyText(copyable.length)}</button>}
      </div>
      {preview ? (
        <div className="flex flex-none flex-col gap-2">
          <button type="button" className={primary} onClick={onCopy}>{copyText(copyable.length)}</button>
          <button type="button" className={secondary} onClick={onAdd}>+ Add a block</button>
        </div>
      ) : (
        <button type="button" className={`${primary} flex-none`} onClick={onClose}>{n ? `Set ${n} ${n === 1 ? 'block' : 'blocks'}` : 'Leave it blank'}</button>
      )}
    </div>
  );
}
