// src/lib/server/records.ts
// One sync: check what came in, scramble it, save it, then hand back everything this device hasn't seen.
// `db` is the person's own signed-in connection, so the database checks who they are as well.
import "server-only";
import { z } from "zod";
import { open, seal, slotFor } from "./crypto";

const KEY = /^(settings|(day|week)\/\d{4}-\d{2}-\d{2}|month\/\d{4}-\d{2}|quarter\/\d{4}-Q[1-4]|year\/\d{4}\/[a-z-]{2,20}|(goal|mark|thing|person|forecast|watch)\/[\w-]{1,64})$/;
export const recordKey = (key: string) => KEY.test(key);
export const SyncIn = z.object({
  after: z.number().int().min(0),
  changes: z.array(z.object({ key: z.string().regex(KEY), body: z.unknown(), rev: z.number().int().min(0) })).max(200),
});
export type SyncIn = z.infer<typeof SyncIn>;
export const PAGE = 500;

// Reviews unlock on the device, by the person's own clock. This only stops dates that can't be right anywhere on Earth.
export function tooEarly(key: string, now: Date) {
  const [kind, p] = key.split("/"), day = 86_400_000;
  const start = kind === "day" ? Date.parse(p) - 2 * day : kind === "week" ? Date.parse(p) - 2 * day : kind === "month" ? Date.UTC(+p.slice(0, 4), +p.slice(5, 7), 0) - 2 * day : kind === "quarter" ? Date.UTC(+p.slice(0, 4), +p.slice(6) * 3, 0) - 2 * day : -Infinity;
  return now.getTime() < start;
}

export type Db = {
  save: (rows: { slot: string; value: string; rev: number; removed: boolean }[]) => Promise<{ slot: string; rev: number; conflict?: string }[]>;
  since: (after: number, limit: number) => Promise<{ slot: string; value_enc: string; rev: number; seq: number }[]>;
};

export async function sync(db: Db, userId: string, input: SyncIn, now = new Date()) {
  const lock = (key: string, body: unknown) => { const slot = slotFor(userId, key); return { slot, value: seal(userId, `record|${slot}`, JSON.stringify({ key, body })) }; };
  const unlock = (slot: string, value: string) => JSON.parse(open(userId, `record|${slot}`, value)) as { key: string; body: unknown };

  const ok = input.changes.filter((x) => !tooEarly(x.key, now)), bySlot = new Map<string, string>();
  const rows = ok.map((x) => { const l = lock(x.key, x.body ?? null); bySlot.set(l.slot, x.key); return { ...l, rev: x.rev, removed: x.body === null || x.body === undefined }; });
  const done = rows.length ? await db.save(rows) : [];
  const saved = done.filter((d) => d.conflict === undefined).map((d) => ({ key: bySlot.get(d.slot)!, rev: d.rev }));
  const conflicts = done.filter((d) => d.conflict !== undefined).map((d) => ({ ...unlock(d.slot, d.conflict!), rev: d.rev }));

  const mine = new Map(saved.map((s) => [s.key, s.rev]));
  const fresh = await db.since(input.after, PAGE);
  const changes = fresh.map((r) => ({ ...unlock(r.slot, r.value_enc), rev: r.rev })).filter((r) => mine.get(r.key) !== r.rev); // no need to send back what just arrived
  return { saved, conflicts, changes, after: fresh.length ? Number(fresh[fresh.length - 1].seq) : input.after, more: fresh.length === PAGE, refused: input.changes.length - ok.length };
}
