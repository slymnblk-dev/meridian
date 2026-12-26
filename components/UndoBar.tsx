'use client';
import { useEffect, useEffectEvent } from 'react';

export function UndoBar({ name, onUndo, onDismiss }: { name: string; onUndo: () => void; onDismiss: () => void }) {
  // Goes away by itself, so it never stays on top of the buttons.
  const expire = useEffectEvent(onDismiss);
  useEffect(() => {
    const timer = setTimeout(() => expire(), 5000);
    return () => clearTimeout(timer);
  }, [name]);
  return (
    <div role="status" className="fixed inset-x-4 bottom-28 z-10 mx-auto flex max-w-[390px] items-center gap-3 rounded-[28px] bg-raised py-2 pr-2 pl-5">
      <span className="min-w-0 flex-1 truncate">Deleted {name}</span>
      <button type="button" className="min-h-11 cursor-pointer rounded-[22px] bg-accent px-4 font-extrabold text-on-accent" onClick={onUndo}>Undo</button>
      <button type="button" aria-label="Dismiss" className="size-11 cursor-pointer text-mute" onClick={onDismiss}>✕</button>
    </div>
  );
}
