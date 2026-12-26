export const button = 'min-h-[60px] w-full rounded-[30px] text-lg font-extrabold cursor-pointer';
export const primary = `${button} bg-accent text-on-accent`;
export const secondary = `${button} bg-raised text-ink`;
export const title = 'text-5xl leading-none font-extrabold tracking-[-0.04em]';
export const chip = (on: boolean) =>
  `h-[52px] flex-1 rounded-[26px] text-base font-semibold cursor-pointer ${on ? 'bg-ink text-on-accent' : 'bg-raised text-ink'}`;
export const smallChip = (on: boolean) =>
  `h-11 flex-1 rounded-[22px] text-sm font-semibold cursor-pointer ${on ? 'bg-ink text-on-accent' : 'bg-raised text-ink'}`;
/** A calm list line: no box, just a divider. */
export const row = 'flex min-h-16 w-full flex-none items-center gap-4 border-b border-raised text-lg font-semibold';
