export type View =
  | { name: 'home' | 'day' | 'week' | 'focus' | 'done' | 'tomorrow' | 'settings' | 'todo' }
  | { name: 'add'; tomorrow?: boolean; start?: number; length?: number }
  | { name: 'edit'; id: string };
export type Go = (view: View) => void;
