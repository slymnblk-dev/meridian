import type { Task } from '@/lib/tasks';
import { TaskInput } from './TaskInput';
import { TaskRow } from './TaskRow';

type Props = { tasks: Task[]; onToggle: (id: string) => void; onAdd: (name: string) => void };

export function BlockTasks({ tasks, onToggle, onAdd }: Props) {
  return (
    <div className="flex flex-col">
      {tasks.map((t) => <TaskRow key={t.id} task={t} onToggle={() => onToggle(t.id)} />)}
      <TaskInput placeholder="+ Add a task" onAdd={onAdd} className="h-11 w-full rounded-xl bg-transparent px-2 text-base font-semibold placeholder:text-current placeholder:opacity-70" />
    </div>
  );
}
