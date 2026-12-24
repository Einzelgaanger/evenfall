// sync.ts
// Writing works with no signal. Each device keeps every record, and this file settles the differences when it's back online.
// No network and no storage in here: the app passes records in and stores what comes out.
import type { Book, Goal } from "./types";

export type Rec = {
  key: string; // "day/2027-01-12", "goal/k3f9x2a", "settings"
  body: unknown; // null once removed
  rev: number; // the server's version this copy is based on. 0 if the server hasn't seen it
  dirty: boolean; // changed here since the last sync
  base: unknown; // the body as the server last had it, kept only while dirty
};
export type Change = { key: string; body: unknown; rev: number };
export type Reply = { saved: { key: string; rev: number }[]; conflicts: Change[]; changes: Change[]; after: number; more: boolean };

/* ---- writing ---- */
export const write = (old: Rec | undefined, key: string, body: unknown): Rec =>
  !old ? { key, body, rev: 0, dirty: true, base: undefined } : { ...old, body, dirty: true, base: old.dirty ? old.base : old.body };

/* ---- putting two versions together ---- */
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const hasIds = (xs: unknown[]) => xs.length > 0 && xs.every((x) => isObj(x) && typeof x.id === "string");
// The boxes people write sentences in. If both sides changed one, keep both rather than choose.
// The yearly form's keys have dots in them ("gather.recall"), and anything longer than a few words there is writing too.
const isWriting = (name: string, a: string, b: string) => WRITING.has(name) || (name.includes(".") && Math.max(a.length, b.length) > 30);
const WRITING = new Set(["line", "see", "block", "then", "gave", "took", "keep", "stop", "start", "moved", "instead", "drop", "answer", "expected", "happened", "knew", "difference", "next"]);

// base is what both started from. Whatever only one side changed is kept from that side.
export function merge(base: unknown, mine: unknown, theirs: unknown, name = ""): unknown {
  if (same(mine, theirs) || same(theirs, base)) return mine;
  if (same(mine, base)) return theirs;
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {}, out: Record<string, unknown> = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const v = !(k in mine) ? (same(theirs[k], b[k]) ? undefined : theirs[k]) : !(k in theirs) ? (same(mine[k], b[k]) ? undefined : mine[k]) : merge(b[k], mine[k], theirs[k], k);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : [];
    if ([mine, theirs, b].every((xs) => !xs.length || hasIds(xs))) {
      const at = (xs: unknown[]) => new Map(xs.map((x) => [(x as { id: string }).id, x]));
      const M = at(mine), T = at(theirs), B = at(b);
      return [...new Set([...M.keys(), ...T.keys()])].flatMap((id) => {
        if (M.has(id) && T.has(id)) return [merge(B.get(id), M.get(id), T.get(id))];
        return B.has(id) ? [] : [M.get(id) ?? T.get(id)]; // missing from one side and known before: it was taken out
      });
    }
    // Plain lists and logs: keep what both have, add what either added, drop what either took out. Counts matter: two runs are two runs.
    const left = (xs: unknown[]) => { const m = new Map<string, number>(); for (const x of xs) { const k = JSON.stringify(x); m.set(k, (m.get(k) ?? 0) + 1); } return m; };
    const M = left(mine), T = left(theirs), B = left(b), out: unknown[] = [];
    for (const k of new Set([...mine, ...theirs].map((x) => JSON.stringify(x)))) {
      const was = B.get(k) ?? 0, n = was + ((M.get(k) ?? 0) - was) + ((T.get(k) ?? 0) - was);
      for (let i = 0; i < n; i++) out.push(JSON.parse(k));
    }
    return out;
  }
  if (typeof mine === "string" && typeof theirs === "string" && isWriting(name, mine, theirs)) return !mine.trim() ? theirs : !theirs.trim() ? mine : `${theirs}\n${mine}`;
  return mine; // a number, a choice, a tick: the device in hand wins
}

/* ---- one round trip ---- */
// Half-finished reviews and small things about this phone. They're records like any other, but they never leave it.
export const staysHere = (key: string) => key.startsWith("draft/");
export const outgoing = (recs: Iterable<Rec>, max = 200): Change[] => {
  const out: Change[] = [];
  for (const r of recs) if (r.dirty && !staysHere(r.key)) { out.push({ key: r.key, body: r.body, rev: r.rev }); if (out.length === max) break; }
  return out;
};

// sent is what outgoing() returned. Anything typed while the request was away stays dirty and goes next time.
export function settle(recs: Map<string, Rec>, sent: Change[], reply: Reply): Map<string, Rec> {
  const out = new Map(recs), was = new Map(sent.map((s) => [s.key, s]));
  for (const s of reply.saved) {
    const r = out.get(s.key)!, moved = !same(r.body, was.get(s.key)!.body);
    out.set(s.key, { ...r, rev: s.rev, dirty: moved, base: moved ? was.get(s.key)!.body : undefined });
  }
  for (const c of [...reply.conflicts, ...reply.changes]) {
    const r = out.get(c.key);
    if (r && c.rev <= r.rev) continue; // already have it
    if (!r || !r.dirty) { out.set(c.key, { key: c.key, body: c.body, rev: c.rev, dirty: false, base: undefined }); continue; }
    // Changed here as well. A deletion only wins if nothing was written here since.
    const body = c.body === null ? r.body : r.body === null ? null : merge(r.base, r.body, c.body);
    out.set(c.key, { key: c.key, body, rev: c.rev, dirty: !same(body, c.body), base: same(body, c.body) ? undefined : c.body });
  }
  return out;
}

// Keeps going until nothing is waiting in either direction. get and set let the app carry on being used in between.
// Call it when the app opens, when it comes back to the front, a few seconds after a change, and when the signal returns.
export async function syncAll(o: { get: () => Map<string, Rec>; set: (recs: Map<string, Rec>) => void; after: number; post: (body: { after: number; changes: Change[] }) => Promise<Reply> }) {
  let after = o.after;
  for (let i = 0; i < 40; i++) {
    const sent = outgoing(o.get().values()), reply = await o.post({ after, changes: sent });
    o.set(settle(o.get(), sent, reply));
    after = reply.after;
    if (!reply.more && !outgoing(o.get().values(), 1).length) break;
  }
  return after; // keep this next to the records, and send it next time
}

/* ---- records to the Book the rest of the code uses, and back ---- */
const LISTS = { day: "days", week: "weeks", month: "months", quarter: "quarters", goal: "goals", mark: "marks", thing: "things", person: "people", forecast: "forecasts", watch: "watches" } as const;
export type RecKind = keyof typeof LISTS;
export const keyOf = (kind: RecKind, body: { id?: string; date?: string; period?: string }) => `${kind}/${body.id ?? body.date ?? body.period}`;

// The goals that changed, ready to save.
export const changedGoals = (was: Goal[], now: Goal[]) => now.filter((g, i) => g !== was[i]).map((g): [string, Goal] => [keyOf("goal", g), g]);

export function toBook(recs: Iterable<Rec>, settings: Book["settings"]): Book {
  const book: Book = { settings, days: [], weeks: [], months: [], quarters: [], goals: [], marks: [], things: [], people: [], forecasts: [], watches: [] };
  for (const r of recs) {
    if (r.body === null) continue;
    if (r.key === "settings") { book.settings = { ...settings, ...(r.body as object) }; continue; }
    const list = LISTS[r.key.split("/")[0] as RecKind];
    if (list) (book[list] as unknown[]).push(r.body); // "year/…" records belong to the yearly form and are read there
  }
  book.days.sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const k of ["weeks", "months", "quarters"] as const) (book[k] as { period: string }[]).sort((a, b) => (a.period < b.period ? -1 : 1));
  return book;
}
export function fromBook(book: Book): Rec[] {
  const out: Rec[] = [write(undefined, "settings", book.settings)];
  for (const [kind, list] of Object.entries(LISTS) as [RecKind, keyof Book][]) for (const x of book[list] as { id?: string }[]) out.push(write(undefined, keyOf(kind, x), x));
  return out;
}
