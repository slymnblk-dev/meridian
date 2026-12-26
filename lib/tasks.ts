import type { Block } from './blocks';
import { DAY, dateFromKey, dateKey } from './time';

/** A to-do. With `day` and `block` it sits inside a block; `done` is the day it was ticked. */
export type Task = { id: string; name: string; length: number; day?: string; block?: string; done?: string };

export const TASK_LENGTHS = [30, 60, 90, 120];
export const nextLength = (length: number) => TASK_LENGTHS[(TASK_LENGTHS.indexOf(length) + 1) % TASK_LENGTHS.length];

export const tasksIn = (tasks: Task[], day: string, block: string) => tasks.filter((t) => t.day === day && t.block === block);

/** True while the task's block is still ahead or running. */
function waiting(t: Task, blocksOn: (day: string) => Block[], today: string, minute: number) {
  if (!t.day || !t.block) return false;
  const block = blocksOn(t.day).find((b) => b.id === t.block);
  if (!block) return false;
  if (t.day > today) return true;
  const end = block.start + block.length;
  if (t.day === today) return end > minute;
  return t.day === dateKey(dateFromKey(today), -1) && end - DAY > minute;
}

/** The To do list: free tasks, unfinished ones whose block is over, and what was ticked there today. */
export const listed = (tasks: Task[], blocksOn: (day: string) => Block[], today: string, minute: number) =>
  tasks.filter((t) => !waiting(t, blocksOn, today, minute) && (!t.done || (t.done === today && !t.block)));
