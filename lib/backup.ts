import { parseState, type State } from './store';
import { dateKey } from './time';

export const backupName = (now: Date) => `meridian-backup-${dateKey(now)}.json`;

/** The saved state inside a backup file, or null if the file is not a Meridian backup. */
export function readBackup(text: string): State | null {
  try {
    const data = JSON.parse(text) as Partial<State> | null;
    if (data?.version !== 1 || typeof data.days !== 'object' || !data.days) return null;
  } catch {
    return null;
  }
  // A timer from the past must not start counting again.
  return { ...parseState(text), welcomed: true, focus: null };
}

export function downloadBackup(state: State) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = backupName(new Date());
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
