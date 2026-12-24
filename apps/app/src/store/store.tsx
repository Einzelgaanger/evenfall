// The one place the app keeps what someone has written. Pages read `book` and call `put`. They never touch the disk or the network.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { asOf, changedGoals, doneIn, fromBook, record, sampleBook, syncAll, toBook, write, type Book, type Day, type DateKey, type Kind, type Moment, type Rec, type Reply, type Settings, addDays } from '@app/core';
import { clear, load, save } from './disk';
import { planReminders } from '../reminders';
import { loadSession, postSync, refreshSession } from './account';

export type Mine = Settings & { name: string; joined: DateKey | null; hideFeel?: boolean };
export const DEFAULTS: Mine = { opens: 1080, remindAt: 1230, weekEnds: 0, name: '', joined: null };
type Store = {
  ready: boolean; demo: boolean; now: Moment; me: Mine; book: Book; done: (kind: Kind, period: string) => boolean;
  put: (entries: [key: string, body: unknown][]) => void;
  day: (date: DateKey) => Day; // the record for a day, or an empty one
  local: <T>(key: `draft/${string}`) => T | null; // a record that never leaves this phone
  logGoal: (id: string, date: DateKey) => void;
  lookAround: () => void; startOver: () => Promise<void>;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('useStore needs a StoreProvider above it'); return s; };

const pad = (n: number) => String(n).padStart(2, '0');
const clockNow = (): Moment => { const d = new Date(); return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, minutes: d.getHours() * 60 + d.getMinutes() }; };
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
// After midnight it's still last night, until five in the morning.
export const dayNow = (now: Moment) => (now.minutes < 300 ? addDays(now.date, -1) : now.date);
export const isEvening = (now: Moment, s: Settings) => now.minutes >= s.opens || now.minutes < 300;
const EMPTY = (date: DateKey): Day => ({ date, closed: false, feel: null, sleep: null, three: [], marks: {}, things: [], people: [], line: '', asked: null });

export function StoreProvider({ children }: { children: ReactNode }) {
  const held = useRef(new Map<string, Rec>()), [recs, show] = useState<Map<string, Rec>>(held.current), [ready, setReady] = useState(false), [demo, setDemo] = useState(false), [real, setReal] = useState(clockNow);
  const runSync = useCallback(async () => {
    if (demo) return;
    let session = await loadSession();
    if (!session) return;
    try {
      const after = await syncAll({
        get: () => held.current,
        set: (next) => { held.current = next; show(next); void save([...next.values()].filter((r) => r.key !== 'draft/session')); },
        after: typeof held.current.get('draft/after')?.body === 'number' ? held.current.get('draft/after')!.body as number : 0,
        post: async (body) => {
          let r = await postSync(session!, body);
          if (r.status === 401) { const n = await refreshSession(session!); if (!n) throw new Error('sign_in'); session = n; r = await postSync(n, body); }
          if (!r.ok) throw new Error('try_again');
          return r.data as unknown as Reply;
        },
      });
      const rec = write(held.current.get('draft/after'), 'draft/after', after);
      held.current = new Map(held.current).set('draft/after', rec); show(held.current); void save([rec]);
    } catch { /* next open, or the next change, tries again */ }
  }, [demo]);
  const syncSoon = useRef(() => {});
  syncSoon.current = () => { setTimeout(() => void runSync(), 5000); };
  useEffect(() => { load().then((list) => { held.current = new Map(list.map((r) => [r.key, r])); show(held.current); void runSync(); }).finally(() => setReady(true)); }, [runSync]);
  useEffect(() => { // the clock: every half minute, and whenever the app comes back to the front
    const tick = () => setReal((old) => { const n = clockNow(); return n.date === old.date && n.minutes === old.minutes ? old : n; });
    const t = setInterval(tick, 30_000), a = AppState.addEventListener('change', (s) => { if (s === 'active') { tick(); void runSync(); } });
    return () => { clearInterval(t); a.remove(); };
  }, [runSync]);

  const put = useCallback((entries: [string, unknown][]) => {
    const next = new Map(held.current), changed = entries.map(([key, body]) => { const r = write(next.get(key), key, body); next.set(key, r); return r; });
    held.current = next; show(next);
    if (!demo) void save(changed);
    if (!demo) syncSoon.current();
  }, [demo]);

  const now = demo ? { date: '2026-09-08', minutes: 1234 } : real;
  const { me, book } = useMemo(() => { const book = toBook(recs.values(), DEFAULTS); return { book, me: book.settings as Mine }; }, [recs]);
  const done = useMemo(() => doneIn(book, [], me.joined ?? '0000-01-01'), [book, me.joined]);
  const date = now.date, on = ready && !demo && !!me.joined;
  useEffect(() => { if (on) { const t = setTimeout(() => void planReminders(clockNow(), me, done), 1200); return () => clearTimeout(t); } }, [on, done, me, date]);

  const value = useMemo<Store>(() => ({
    ready, demo, now, me, book, done, put,
    day: (d) => book.days.find((x) => x.date === d) ?? EMPTY(d),
    local: <T,>(key: string) => (held.current.get(key)?.body ?? null) as T | null,
    logGoal: (id, d) => put(changedGoals(book.goals, record(book.goals, id, d, 1, newId()))),
    lookAround: () => { held.current = new Map(fromBook(asOf(sampleBook(), '2026-09-08', false)).map((r) => [r.key, r])); held.current.set('settings', write(undefined, 'settings', { ...DEFAULTS, name: 'Zawadi', joined: '2026-01-01' })); setDemo(true); show(held.current); },
    startOver: async () => { if (!demo) await clear(); held.current = new Map(); setDemo(false); show(held.current); },
  }), [ready, demo, now.date, now.minutes, me, book, done, put]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
