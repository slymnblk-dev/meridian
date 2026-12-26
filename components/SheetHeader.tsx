import { title } from './ui';

export function SheetHeader({ heading, onClose }: { heading: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <h1 className={title}>{heading}</h1>
      <button type="button" className="min-h-11 cursor-pointer text-mute" onClick={onClose}>Close</button>
    </div>
  );
}
