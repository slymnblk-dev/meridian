export type View =
  | { name: 'home' }
  | { name: 'day' }
  | { name: 'add' }
  | { name: 'edit'; id: string };
export type Go = (view: View) => void;
