'use client';
import { useState, useSyncExternalStore } from 'react';
import { carriedOver, currentBlock } from '@/lib/blocks';
import { dateKey } from '@/lib/time';
import { useNow } from '@/lib/useNow';
import { useStore } from '@/lib/useStore';
import { yesterdayOf } from '@/lib/store';
import type { View } from '@/lib/view';
import { BlockForm } from './BlockForm';
import { DayRiver } from './DayRiver';
import { Desktop } from './Desktop';
import { EmptyDay } from './EmptyDay';
import { Home } from './Home';
import { NavBar } from './NavBar';
import { UndoBar } from './UndoBar';
import { Welcome } from './Welcome';

const query = '(min-width: 1024px)';
const subscribe = (cb: () => void) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function App() {
  const { state, dispatch, ready, saveFailed } = useStore();
  const wide = useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
  const now = useNow();
  const [view, setView] = useState<View>({ name: 'home' });
  const [removed, setRemoved] = useState<{ day: string; block: (typeof state.days)[string][number] }>();

  if (!ready) return null;
  if (!state.welcomed) return <Welcome onDone={(wake, sleep) => dispatch({ type: 'welcome', wake, sleep })} />;

  const day = dateKey(now);
  const minute = now.getHours() * 60 + now.getMinutes();
  const blocks = state.days[day] ?? [];
  const carried = carriedOver(yesterdayOf(state, now));
  const shown = [...carried, ...blocks];
  const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const close = () => setView({ name: 'home' });
  const editing = view.name === 'edit' ? blocks.find((b) => b.id === view.id) : undefined;

  const form = view.name === 'add' ? (
    <BlockForm key="add" heading="New block" saveLabel="Add to my day" blocks={shown} onClose={close}
      initial={{ name: '', start: (Math.ceil(minute / 15) * 15) % 1440, length: 60 }}
      onSave={(d) => { dispatch({ type: 'add', day, block: { ...d, id: newId() } }); close(); }} />
  ) : editing ? (
    <BlockForm key={editing.id} heading="Edit block" saveLabel="Save changes" blocks={shown} ignoreId={editing.id} onClose={close}
      initial={{ name: editing.name, start: editing.start, length: editing.length }}
      onSave={(draft) => { dispatch({ type: 'update', day, id: editing.id, draft }); close(); }}
      onDelete={() => { dispatch({ type: 'remove', day, id: editing.id }); setRemoved({ day, block: editing }); close(); }} />
  ) : null;

  const notices = (
    <>
      {saveFailed && <p role="alert" className="fixed inset-x-4 top-2 z-10 rounded-2xl bg-raised p-3 text-center text-warn">Could not save. Your browser storage is full or blocked.</p>}
      {removed && <UndoBar name={removed.block.name} onUndo={() => { dispatch({ type: 'add', day: removed.day, block: removed.block }); setRemoved(undefined); }} onDismiss={() => setRemoved(undefined)} />}
    </>
  );

  if (wide) return <>{notices}<Desktop blocks={shown} listed={blocks} minute={minute} date={date} go={setView} panel={form} /></>;

  const tab = view.name === 'day' ? 'day' : 'home';
  return (
    <main className="mx-auto flex h-dvh max-w-[430px] flex-col justify-between gap-4 overflow-y-auto px-8 pt-10 pb-8">
      {notices}
      {form ?? (
        <>
          {!(tab === 'day' ? blocks : shown).length ? (
            <EmptyDay date={date} canCopy={yesterdayOf(state, now).length > 0} onAdd={() => setView({ name: 'add' })}
              onCopy={() => dispatch({ type: 'setDay', day, blocks: yesterdayOf(state, now).map((b) => ({ ...b, id: newId() })) })} />
          ) : tab === 'day' ? (
            <DayRiver blocks={blocks} activeId={currentBlock(shown, minute)?.id} go={setView} />
          ) : (
            <Home blocks={shown} minute={minute} go={setView} />
          )}
          {shown.length > 0 && <NavBar active={tab} go={setView} />}
        </>
      )}
    </main>
  );
}
