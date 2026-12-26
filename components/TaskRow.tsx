import type { Task } from '@/lib/tasks';

export function Check({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={!!task.done} aria-label={task.name} onClick={onToggle}
      className="flex size-11 flex-none cursor-pointer items-center justify-center">
      <span className={`flex size-6 items-center justify-center rounded-lg border-2 border-current text-base font-extrabold ${task.done ? 'opacity-60' : ''}`}>{task.done ? '✓' : ''}</span>
    </button>
  );
}

export function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <div className="flex min-h-10 items-center gap-1">
      <Check task={task} onToggle={onToggle} />
      <span className={`min-w-0 break-words text-base font-semibold ${task.done ? 'line-through opacity-60' : ''}`}>{task.name}</span>
    </div>
  );
}
