import { describe, expect, it } from 'vitest';
import { backupName, readBackup } from '@/lib/backup';
import { newFocus } from '@/lib/focus';
import { initialState } from '@/lib/store';

const block = { id: 'a', name: 'Run', start: 420, length: 30 };

describe('backup', () => {
  it('brings back what was saved, without an old timer', () => {
    const saved = { ...initialState, welcomed: true, days: { '2026-12-26': [block] }, focus: newFocus('f', 'Run') };
    expect(readBackup(JSON.stringify(saved))).toEqual({ ...saved, focus: null });
  });
  it('refuses other files', () => {
    for (const text of ['', 'hello', 'null', '[]', '{"version":2,"days":{}}', '{"version":1}'])
      expect(readBackup(text)).toBeNull();
  });
  it('dates the file name', () => expect(backupName(new Date(2026, 11, 26))).toBe('meridian-backup-2026-12-26.json'));
});
