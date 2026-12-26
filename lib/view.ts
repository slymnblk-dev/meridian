export type View =
  | { name: 'home' | 'day' | 'week' | 'focus' | 'done' | 'tomorrow' | 'settings' }
  | { name: 'add'; tomorrow?: boolean }
  | { name: 'edit'; id: string };
export type Go = (view: View) => void;
