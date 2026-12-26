'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { carriedOver, currentBlock, freeStart, nextBlock, type Block } from '@/lib/blocks';
import { chime } from '@/lib/chime';
import { finishIfDue, newFocus, type Focus } from '@/lib/focus';
import { blocksOn, plannedOn, repeatOf } from '@/lib/store';
import { dateKey, longDate } from '@/lib/time';
import { useNow } from '@/lib/useNow';
import { useStore } from '@/lib/useStore';
import type { View } from '@/lib/view';
import { hoursOn } from '@/lib/week';
import { BlockForm } from './BlockForm';
import { DayRiver } from './DayRiver';
import { Desktop } from './Desktop';
import { DoneScreen } from './DoneScreen';
import { EmptyDay } from './EmptyDay';
import { FocusScreen } from './FocusScreen';
import { Home } from './Home';
import { NavBar } from './NavBar';
import { Nudge } from './Nudge';
import { SettingsScreen } from './SettingsScreen';
import { TomorrowScreen } from './TomorrowScreen';
import { UndoBar } from './UndoBar';
import { WeekScreen } from './WeekScreen';
import { Welcome } from './Welcome';

const query = '(min-width: 1024px)';
const subscribe = (cb: () => void) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); };
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const phone = 'mx-auto flex h-dvh max-w-[430px] flex-col justify-between gap-4 overflow-y-auto px-8 pt-10 pb-8';

export function App() {
  const { state, dispatch, ready, saveFailed } = useStore();
  const wide = useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
  const now = useNow();
  const [view, setView] = useState<View>({ name: 'home' });
  const [removed, setRemoved] = useState<{ day: string; block: Block }>();
  const [dismissed, setDismissed] = useState('');

  // Finishes a timer that ran out, also one that ran out while the app was closed.
  const focus = state.focus;
  const sounds = state.settings.sounds;
  useEffect(() => {
    if (!ready || !focus) return;
    const check = () => {
      const due = finishIfDue(focus, Date.now());
      if (!due) return;
      if (sounds && Date.now() - due.at < 5000) chime();
      dispatch({ type: 'focus', focus: due.focus, day: dateKey(new Date(due.at)) });
    };
    check();
    const timer = setInterval(check, 500);
    return () => clearInterval(timer);
  }, [ready, focus, sounds, dispatch]);

  if (!ready) return null;
  if (!state.welcomed) return <Welcome onDone={(wake, sleep) => dispatch({ type: 'welcome', wake, sleep })} />;

  const day = dateKey(now);
  const next = dateKey(now, 1);
  const yesterday = dateKey(now, -1);
  const minute = now.getHours() * 60 + now.getMinutes();
  const blocks = blocksOn(state, day);
  const carried = carriedOver(blocksOn(state, yesterday)).map((b) => ({ ...b, id: `${b.id}:prev` }));
  const shown = [...carried, ...blocks];
  const date = longDate(now);
  const close = () => setView({ name: 'home' });
  const saveFocus = (f: Focus | null) => dispatch({ type: 'focus', focus: f, day: dateKey(new Date()) });
  const focusing = state.focus?.status === 'active';
  const startFocus = () => {
    // A timer that never started takes the name of the block you are in now.
    if (!focusing || (state.focus?.done === 0 && state.focus.since === null)) saveFocus(newFocus(newId(), currentBlock(shown, minute)?.name ?? 'Focus'));
    setView({ name: 'focus' });
  };

  if (view.name === 'focus' && state.focus) return <FocusScreen focus={state.focus} newId={newId} save={saveFocus} leave={close} />;

  const editing = view.name === 'edit' ? blocks.find((b) => b.id === view.id) : undefined;
  const blocksFor = (tomorrow: boolean) => (tomorrow ? blocksOn(state, next) : shown);
  const tomorrowScreen = (
    <TomorrowScreen blocks={plannedOn(state, next)} skipped={state.skipped[next] ?? []} onClose={close}
      onSkip={(id) => dispatch({ type: 'skip', day: next, id })} onAdd={() => setView({ name: 'add', tomorrow: true })} />
  );
  const sheet = view.name === 'add' ? (
    <BlockForm key="add" heading="New block" saveLabel="Add to my day" blocksFor={blocksFor} onClose={close} pickDay initialTomorrow={view.tomorrow}
      initial={{ name: '', start: 0, length: 60 }} suggest={(tomorrow, length) => freeStart(blocksFor(tomorrow), tomorrow ? state.wake : minute, length)}
      onSave={(draft, repeat, tomorrow) => { dispatch({ type: 'save', day: tomorrow ? next : day, id: newId(), draft, repeat }); setView({ name: tomorrow ? 'tomorrow' : 'home' }); }} />
  ) : editing ? (
    <BlockForm key={editing.id} heading="Edit block" saveLabel="Save changes" blocksFor={blocksFor} ignoreId={editing.id} onClose={close}
      initial={{ name: editing.name, start: editing.start, length: editing.length }} initialRepeat={repeatOf(state, editing.id)}
      onSave={(draft, repeat) => { dispatch({ type: 'save', day, id: editing.id, draft, repeat }); close(); }}
      onDelete={() => { dispatch({ type: 'remove', day, id: editing.id }); setRemoved({ day, block: editing }); close(); }} />
  ) : view.name === 'tomorrow' ? tomorrowScreen
    : view.name === 'settings' ? <SettingsScreen state={state} onRestore={(s) => { dispatch({ type: 'load', state: s }); setRemoved(undefined); }} onClose={close} onFlip={(key) => dispatch({ type: 'setting', key })} />
    : null;

  const upcoming = nextBlock(shown, minute);
  const quiet = state.settings.quietWeekends && (now.getDay() === 0 || now.getDay() === 6);
  const nudgeKey = upcoming ? `${day}:${upcoming.id}` : '';
  const notices = (
    <>
      {saveFailed && <p role="alert" className="fixed inset-x-4 top-2 z-10 rounded-2xl bg-raised p-3 text-center text-warn">Could not save. Your browser storage is full or blocked.</p>}
      {state.settings.nudge && !quiet && upcoming && upcoming.start - minute <= 5 && dismissed !== nudgeKey && (
        <Nudge name={upcoming.name} start={upcoming.start} sound={sounds} onDismiss={() => setDismissed(nudgeKey)} />
      )}
      {removed && <UndoBar name={removed.block.name} onUndo={() => { dispatch({ type: 'restore', ...removed }); setRemoved(undefined); }} onDismiss={() => setRemoved(undefined)} />}
    </>
  );

  const hours = hoursOn(state.sessions, day);
  const dayDone = hours > 0 && !currentBlock(shown, minute) && !upcoming;
  const week = <WeekScreen sessions={state.sessions} today={day} />;
  const done = <DoneScreen hours={hours} mood={state.moods[day]} onMood={(mood) => dispatch({ type: 'mood', day, mood })} onWeek={() => setView({ name: 'week' })} />;

  if (wide) {
    if (view.name === 'week' || view.name === 'done') return (
      <main className={phone}>
        <button type="button" className="min-h-11 flex-none cursor-pointer self-end text-mute" onClick={close}>Close</button>
        {view.name === 'week' ? week : done}
      </main>
    );
    return <>{notices}<Desktop blocks={shown} listed={blocks} minute={minute} date={date} focusing={focusing} onFocus={startFocus} go={setView} panel={sheet} /></>;
  }

  const tab = view.name === 'day' || view.name === 'week' ? view.name : 'home';
  const empty = tab === 'day' ? !blocks.length : !shown.length && !focusing;
  const copyable = state.days[yesterday] ?? [];
  return (
    <main className={phone}>
      {notices}
      {sheet ?? (view.name === 'done' ? done : (
        <>
          {tab === 'week' ? week : empty ? (
            <>
              <div className="flex justify-end gap-5 text-base text-mute">
                <button type="button" className="min-h-11 cursor-pointer" onClick={() => setView({ name: 'tomorrow' })}>Tomorrow</button>
                <button type="button" className="min-h-11 cursor-pointer" onClick={() => setView({ name: 'settings' })}>Settings</button>
              </div>
              <EmptyDay date={date} canCopy={copyable.length > 0} onAdd={() => setView({ name: 'add' })}
                onCopy={() => dispatch({ type: 'setDay', day, blocks: copyable.map((b) => ({ ...b, id: newId() })) })} />
            </>
          ) : tab === 'day' ? (
            <DayRiver blocks={blocks} activeId={currentBlock(shown, minute)?.id} go={setView} />
          ) : (
            <Home blocks={shown} minute={minute} focusing={focusing} dayDone={dayDone} onFocus={startFocus} go={setView} />
          )}
          <NavBar active={tab} go={setView} />
        </>
      ))}
    </main>
  );
}
