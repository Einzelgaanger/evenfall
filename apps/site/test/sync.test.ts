// Two phones, one real database, and the same code the app and the server use.
import { beforeAll, describe, expect, it } from "vitest";
import { changedGoals, fromBook, merge, outgoing, recordThree, sampleBook, syncAll, toBook, write, type Rec } from "@app/core";
import { A, database } from "./db";
import { open, seal, slotFor } from "../src/lib/server/crypto";
import { sync, SyncIn, tooEarly, type Db } from "../src/lib/server/records";

let as: Awaited<ReturnType<typeof database>>["as"], db: Db;
const NOW = new Date("2027-01-12T18:00:00Z");
beforeAll(async () => {
  ({ as } = await database());
  await as(A, "insert into public.profiles (user_id, agreed_at) values ($1, now())", [A]);
  db = {
    save: async (rows) => (await as(A, "select public.save_records($1::jsonb) r", [JSON.stringify(rows)])).rows[0].r,
    since: async (after, limit) => (await as(A, "select slot, value_enc, rev, seq from public.records where seq > $1 order by seq limit $2", [after, limit])).rows,
  };
});
class Phone {
  recs = new Map<string, Rec>(); after = 0;
  put(key: string, body: unknown) { this.recs.set(key, write(this.recs.get(key), key, body)); }
  get(key: string): any { return this.recs.get(key)?.body; }
  async sync(during?: () => void) { // the same loop the app runs, with the server a function call away instead of a request
    this.after = await syncAll({
      get: () => this.recs, set: (r) => { this.recs = r; }, after: this.after,
      post: async (body) => { const reply = await sync(db, A, SyncIn.parse(JSON.parse(JSON.stringify(body))), NOW); during?.(); during = undefined; return JSON.parse(JSON.stringify(reply)); },
    });
    if (outgoing(this.recs.values(), 1).length) throw new Error("never settled");
  }
}
const day = (over: object) => ({ date: "2027-01-12", closed: false, feel: null, sleep: null, three: [], marks: {}, things: [], people: [], line: "", asked: null, ...over });

describe("two phones", () => {
  const a = new Phone(), b = new Phone();
  it("share what each one writes", async () => {
    a.put("day/2027-01-12", day({ marks: { run: 1 } })); a.put("goal/g1", { id: "g1", text: "Run", log: [] });
    await a.sync(); await b.sync();
    expect(b.get("day/2027-01-12").marks).toEqual({ run: 1 });
  });
  it("put both together when they were apart", async () => {
    a.put("day/2027-01-12", { ...a.get("day/2027-01-12"), feel: 1, line: "From the bus." });
    a.put("goal/g1", { ...a.get("goal/g1"), log: [{ id: "e1", date: "2027-01-12", value: 1 }] });
    b.put("day/2027-01-12", { ...b.get("day/2027-01-12"), sleep: 7, marks: { run: 1, dad: 1 }, line: "From the kitchen." });
    b.put("goal/g1", { ...b.get("goal/g1"), log: [{ id: "e2", date: "2027-01-12", value: 1 }], text: "Run three times" });
    await a.sync(); await b.sync(); await a.sync();
    expect(a.get("day/2027-01-12")).toEqual(b.get("day/2027-01-12"));
    expect(a.get("day/2027-01-12")).toMatchObject({ feel: 1, sleep: 7, marks: { run: 1, dad: 1 }, line: "From the bus.\nFrom the kitchen." });
    expect(a.get("goal/g1")).toEqual({ id: "g1", text: "Run three times", log: [{ id: "e2", date: "2027-01-12", value: 1 }, { id: "e1", date: "2027-01-12", value: 1 }] }); // two runs, one from each
  });
  it("count the same thing once when it's ticked on both", async () => {
    const goal = { id: "g9", text: "Run three times", kind: "week", period: "2027-01-17", parent: null, measure: { type: "times", target: 3 }, log: [] };
    a.put("goal/g9", goal); a.put("day/2027-01-11", day({ date: "2027-01-11", three: [{ id: "t1", text: "Run", goal: "g9", state: null }] })); await a.sync(); await b.sync();
    for (const phone of [a, b]) { // both offline
      const d = phone.get("day/2027-01-11"), three = d.three.map((t: object) => ({ ...t, state: "done" })), was = [phone.get("goal/g9")];
      phone.put("day/2027-01-11", { ...d, three }); for (const [k, g] of changedGoals(was, recordThree(was, d.three, three, d.date))) phone.put(k, g);
    }
    await a.sync(); await b.sync(); await a.sync();
    expect(a.get("goal/g9").log).toEqual([{ id: "t1", date: "2027-01-11", value: 1 }]);
    expect(b.get("goal/g9").log).toHaveLength(1);
  });
  it("keep what was typed while the request was away", async () => {
    a.put("goal/g1", { ...a.get("goal/g1"), text: "First" });
    await a.sync(() => a.put("goal/g1", { ...a.get("goal/g1"), text: "Second" }));
    await b.sync();
    expect(b.get("goal/g1").text).toBe("Second");
  });
  it("pass deletions on, but not over newer writing", async () => {
    a.put("goal/g2", { id: "g2", text: "Gone" }); a.put("goal/g3", { id: "g3", text: "Wanted" }); await a.sync(); await b.sync();
    a.put("goal/g2", null); a.put("goal/g3", null); b.put("goal/g3", { id: "g3", text: "Still wanted" });
    await a.sync(); await b.sync(); await a.sync();
    expect(b.get("goal/g2")).toBeNull();
    expect(a.get("goal/g3").text).toBe("Still wanted");
  });
  it("keep drafts to themselves", async () => {
    a.put("draft/day/2027-01-12", { step: 3 }); await a.sync(); await b.sync();
    expect(b.recs.has("draft/day/2027-01-12")).toBe(false);
  });
  it("carry a whole year to a new phone", async () => {
    for (const r of fromBook(sampleBook())) a.recs.set(r.key, r);
    a.recs.set("day/2027-01-12", { ...a.recs.get("day/2027-01-12")! });
    await a.sync();
    const c = new Phone(); await c.sync();
    const s = { opens: 1080, remindAt: 1230, weekEnds: 0 as const };
    expect(toBook(c.recs.values(), s).days.length).toBe(sampleBook().days.length + 2); // and the two from the tests above
    expect(toBook(c.recs.values(), s).goals.map((g) => g.id).sort()).toEqual(toBook(a.recs.values(), s).goals.map((g) => g.id).sort());
  });
});

describe("what the server keeps", () => {
  it("can't be read from the database, or moved between rows or people", async () => {
    const rows = (await as("server", "select slot, value_enc from public.records")).rows;
    expect(/From the|day\/|goal\/|2027-/.test(JSON.stringify(rows))).toBe(false);
    const s = slotFor(A, "day/2027-01-12"), v = seal(A, `record|${s}`, "hello");
    expect(open(A, `record|${s}`, v)).toBe("hello");
    expect(() => open(A, "record|elsewhere", v)).toThrow();
    expect(() => open("someone-else", `record|${s}`, v)).toThrow();
  });
  it("turns away keys and dates that make no sense", () => {
    expect(SyncIn.safeParse({ after: 0, changes: [{ key: "day/../../etc", body: {}, rev: 0 }] }).success).toBe(false);
    expect(tooEarly("day/2027-01-13", NOW)).toBe(false); // tomorrow's plan
    expect(tooEarly("day/2027-01-20", NOW)).toBe(true);
    expect(tooEarly("month/2027-01", NOW)).toBe(true);
    expect(tooEarly("month/2027-01", new Date("2027-01-31T04:00:00Z"))).toBe(false); // already evening in Auckland
    expect(tooEarly("quarter/2027-Q1", new Date("2027-03-31T04:00:00Z"))).toBe(false);
    expect(tooEarly("goal/x", NOW)).toBe(false);
  });
});

describe("merging", () => {
  it("keeps each side's changes and drops what either took out", () => {
    const base = { list: [{ id: "1", t: "a" }, { id: "2", t: "b" }], tags: ["x", "y"], n: 1 };
    expect(merge(base, { ...base, list: [{ id: "1", t: "A" }], tags: ["x", "y", "z"] }, { ...base, list: [...base.list, { id: "3", t: "c" }], tags: ["y"], n: 2 }))
      .toEqual({ list: [{ id: "1", t: "A" }, { id: "3", t: "c" }], tags: ["y", "z"], n: 2 });
  });
  it("keeps both when the same yearly answer was written twice, and just one when it's a choice", () => {
    const long = "I ran the half marathon and slept for a week afterwards.";
    expect(merge({ "gather.recall": "" }, { "gather.recall": "Busy." }, { "gather.recall": long })).toEqual({ "gather.recall": `${long}\nBusy.` });
    expect(merge({ "commit.goal.1.fate": "keep" }, { "commit.goal.1.fate": "end" }, { "commit.goal.1.fate": "park" })).toEqual({ "commit.goal.1.fate": "end" });
  });
});
