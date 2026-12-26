'use client';
import { useEffect, useReducer, useState } from 'react';
import { initialState, parseState, reducer, STORAGE_KEY, type Action, type State } from './store';

type Internal = Action | { type: 'load'; state: State };
const root = (s: State, a: Internal) => (a.type === 'load' ? a.state : reducer(s, a));

export function useStore() {
  const [state, dispatch] = useReducer(root, initialState);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch {}
    dispatch({ type: 'load', state: parseState(raw) });
    queueMicrotask(() => setReady(true));
    // Keeps a second open tab from overwriting newer changes.
    const sync = (e: StorageEvent) => { if (e.key === STORAGE_KEY) dispatch({ type: 'load', state: parseState(e.newValue) }); };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    let failed = false;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { failed = true; }
    queueMicrotask(() => setSaveFailed(failed));
  }, [state, ready]);

  return { state, dispatch, ready, saveFailed };
}
