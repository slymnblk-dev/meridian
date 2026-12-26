import type { Settings, State } from '@/lib/store';
import { BackupRows } from './BackupRows';
import { SheetHeader } from './SheetHeader';

const rows: [keyof Settings, string][] = [['nudge', 'Nudge before a block'], ['sounds', 'Sounds'], ['quietWeekends', 'Quiet weekends']];

type Props = { state: State; onFlip: (k: keyof Settings) => void; onRestore: (s: State) => void; onClose: () => void };

export function SettingsScreen({ state, onFlip, onRestore, onClose }: Props) {
  const { settings } = state;
  const row = 'flex min-h-[72px] items-center justify-between gap-3 rounded-[18px] bg-card px-5 text-left text-lg font-semibold';
  return (
    <div className="flex min-h-0 flex-col gap-6 overflow-y-auto">
      <SheetHeader heading="Settings" onClose={onClose} />
      <div className="flex flex-col gap-1">
        {rows.map(([key, name]) => (
          <button key={key} type="button" role="switch" aria-checked={settings[key]} onClick={() => onFlip(key)} className={`${row} cursor-pointer`}>
            <span>{name}</span>
            <span className={`flex h-8 w-14 flex-none rounded-2xl p-1 ${settings[key] ? 'justify-end bg-accent' : 'justify-start bg-[#8f8b81]'}`}><span className="size-6 rounded-xl bg-on-accent" /></span>
          </button>
        ))}
      </div>
      <p className="text-sm text-mute">Nudges and sounds work while the app is open.</p>
      <BackupRows state={state} onRestore={onRestore} />
    </div>
  );
}
