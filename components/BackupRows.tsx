'use client';
import { useState } from 'react';
import { downloadBackup, readBackup } from '@/lib/backup';
import type { State } from '@/lib/store';
import { primary, secondary } from './ui';

export function BackupRows({ state, onRestore }: { state: State; onRestore: (s: State) => void }) {
  const [picked, setPicked] = useState<State>();
  const [message, setMessage] = useState('');
  const row = 'flex min-h-[72px] cursor-pointer items-center justify-between gap-3 rounded-[18px] bg-card px-5 text-left text-lg font-semibold';
  const choose = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const found = readBackup(await file.text().catch(() => ''));
    setPicked(found ?? undefined);
    setMessage(found ? '' : 'That file is not a Meridian backup. Nothing changed.');
  };
  return (
    <div className="flex flex-col gap-1">
      <button type="button" className={row} onClick={() => { downloadBackup(state); setPicked(undefined); setMessage('Backup saved. Look in your downloads.'); }}>
        <span>Backup</span><span className="text-sm text-mute">Save a file</span>
      </button>
      <label className={`${row} focus-within:outline-2 focus-within:outline-accent`}>
        <span>Restore</span><span className="text-sm text-mute">Open a file</span>
        <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => void choose(e.target)} />
      </label>
      {picked && (
        <div className="flex flex-col gap-2 pt-3">
          <p className="text-lg leading-snug text-warn">This replaces everything on this device with the backup.</p>
          <button type="button" className={primary} onClick={() => { onRestore(picked); setPicked(undefined); setMessage('Restored.'); }}>Replace with backup</button>
          <button type="button" className={secondary} onClick={() => setPicked(undefined)}>Cancel</button>
        </div>
      )}
      <p role="status" className="pt-2 text-sm text-mute">{message}</p>
    </div>
  );
}
