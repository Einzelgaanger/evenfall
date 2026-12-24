import { describe, expect, it } from "vitest";
import * as c from "../src";
import type { Day, Goal, Settings } from "../src";

const s: Settings = { opens: 1080, remindAt: 1230, weekEnds: 0 }; // 6 pm, 8:30 pm, weeks end on Sunday
const at = (date: string, h: number, m = 0) => ({ date, minutes: h * 60 + m });
const never = () => false;
const blank = (date: string, more: Partial<Day> = {}): Day => ({ date, closed: true, feel: 0, sleep: 7, three: [], marks: {}, things: [], people: [], line: "", asked: null, ...more });

describe("when things open", () => {
  it("opens the day in the evening and keeps it open until the next one", () => {
    expect(c.stateOf("day", "2027-01-12", at("2027-01-12", 17, 59), s, false)).toBe("locked");
    expect(c.stateOf("day", "2027-01-12", at("2027-01-12", 18), s, false)).toBe("open");
    expect(c.stateOf("day", "2027-01-12", at("2027-01-13", 1), s, false)).toBe("open"); // 1 am still belongs to last night
    expect(c.stateOf("day", "2027-01-12", at("2027-01-13", 17, 59), s, false)).toBe("open");
    expect(c.stateOf("day", "2027-01-12", at("2027-01-13", 18), s, false)).toBe("missed");
    expect(c.stateOf("day", "2027-01-12", at("2027-01-14", 9), s, true)).toBe("done");
    expect(c.currentDay(at("2027-01-13", 1), s)).toBe("2027-01-12");
  });
  it("names weeks by their last day, wherever the week ends", () => {
    expect(c.periodOf("week", "2027-01-12", s)).toBe("2027-01-17");
    expect(c.periodOf("week", "2027-01-17", s)).toBe("2027-01-17");
    expect(c.periodOf("week", "2027-01-12", { ...s, weekEnds: 5 })).toBe("2027-01-15");
    expect(c.lastDay("month", "2028-02")).toBe("2028-02-29");
    expect(c.lastDay("quarter", "2027-Q3")).toBe("2027-09-30");
    expect(c.firstDay("quarter", "2027-Q3")).toBe("2027-07-01");
  });
  it("puts one long review on an evening, the biggest one", () => {
    expect(c.longOn("2027-01-24", s)).toEqual({ kind: "week", period: "2027-01-24" });
    expect(c.longOn("2027-01-31", s)).toEqual({ kind: "month", period: "2027-01" }); // a Sunday and the end of the month
    expect(c.longOn("2027-03-31", s)).toEqual({ kind: "quarter", period: "2027-Q1" });
    expect(c.longOn("2027-12-26", s)).toEqual({ kind: "year", period: "2027" }); // a Sunday and the start of the year review
    expect(c.longOn("2027-12-31", s)).toEqual({ kind: "year", period: "2027" }); // no December month or fourth quarter
    expect(c.longOn("2027-01-12", s)).toBeNull();
    expect(c.foldedInto("week", "2027-01-31", s)).toEqual({ kind: "month", period: "2027-01" });
    expect(c.foldedInto("month", "2027-01", s)).toBeNull();
    expect(c.folds("month", "2027-01", s)).toEqual([{ kind: "week", period: "2027-01-31" }]);
    expect(c.folds("month", "2027-04", s)).toEqual([]);
    expect(c.folds("quarter", "2027-Q1", s)).toEqual([{ kind: "month", period: "2027-03" }]);
  });
  it("offers what's open tonight and leaves out what was folded in", () => {
    const sunday = c.tonight(at("2027-01-24", 20), s, never);
    expect(sunday.day).toBe("2027-01-24");
    expect(sunday.waiting).toContainEqual({ kind: "week", period: "2027-01-24" });
    const month = c.tonight(at("2027-01-31", 20), s, (k) => k === "year");
    expect(month.waiting.map((w) => w.kind)).toEqual(["month"]);
    const later = c.tonight(at("2027-04-06", 20), s, never); // the quarter still open, and a normal week since
    expect(later.waiting.map((w) => w.kind)).toEqual(["quarter", "week"]);
    expect(c.tonight(at("2027-01-05", 12), s, never).waiting.map((w) => `${w.kind} ${w.period}`)).toEqual(["year 2026", "week 2027-01-03"]);
    expect(c.tonight(at("2027-02-01", 12), s, never).waiting.some((w) => w.kind === "year")).toBe(false); // closed at the end of January
  });
  it("doesn't offer reviews from before they joined", () => {
    const done = c.doneIn({ ...c.sampleBook(), days: [], weeks: [], months: [], quarters: [] }, [], "2027-01-12");
    expect(c.tonight(at("2027-01-12", 20), s, done).waiting).toEqual([]);
    expect(c.tonight(at("2027-01-17", 20), s, done).waiting).toEqual([{ kind: "week", period: "2027-01-17" }]);
  });
  it("counts down to the next of each kind", () => {
    const up = c.comingUp(at("2027-01-12", 13, 20), s);
    expect(up.map((u) => `${u.kind} ${u.opens.date}`)).toEqual(["day 2027-01-12", "week 2027-01-17", "month 2027-01-31", "quarter 2027-03-31", "year 2027-12-26"]);
    expect(c.minutesUntil(at("2027-01-12", 13, 20), up[0].opens)).toBe(280);
    expect(c.comingUp(at("2027-11-30", 19), s).find((u) => u.kind === "month")!.opens.date).toBe("2028-01-31"); // December's month is the year review
  });
});

describe("reminders", () => {
  it("sends one an evening at most, thins out, and stops", () => {
    const r = c.reminders(at("2027-01-12", 13), s, never);
    expect(new Set(r.map((x) => x.at.date)).size).toBe(r.length);
    expect(r[0]).toEqual({ at: { date: "2027-01-12", minutes: 1230 }, kind: "day", period: "2027-01-12" });
    expect(r.filter((x) => x.kind === "day" || x.kind === "week")).toHaveLength(c.NIGHTS.length);
    expect(r.filter((x) => x.kind === "month").map((x) => x.period)).toEqual(["2027-01", "2027-02"]);
    expect(r.find((x) => x.kind === "quarter")?.period).toBe("2027-Q1");
    expect(r.length).toBeLessThanOrEqual(60);
  });
  it("says the week instead of the day on the day the week ends, and skips what's done", () => {
    const r = c.reminders(at("2027-01-12", 13), s, (k, p) => k === "day" && p === "2027-01-12");
    expect(r[0].at.date).toBe("2027-01-13");
    expect(r.find((x) => x.at.date === "2027-01-17")).toMatchObject({ kind: "week", period: "2027-01-17" });
  });
  it("can come after midnight for people who finish late", () => {
    const late = { ...s, opens: 1320, remindAt: 30 }; // opens at 10 pm, nudges at 00:30
    expect(c.reminders(at("2027-01-12", 13), late, never)[0]).toEqual({ at: { date: "2027-01-13", minutes: 30 }, kind: "day", period: "2027-01-12" });
  });
});

describe("goals", () => {
  const g = (over: Partial<Goal>): Goal => ({ id: "a", text: "Run", kind: "month", period: "2027-04", parent: null, measure: { type: "times", target: 12 }, log: [], ...over });
  it("knows whether it's far enough along for today", () => {
    expect(c.progress(g({}), "2027-04-02").pace).toBe("on pace"); // too early to be behind
    expect(c.progress(g({ log: [{ date: "2027-04-03", value: 1 }] }), "2027-04-15").pace).toBe("behind");
    const six = g({ log: Array.from({ length: 6 }, (_, i) => ({ date: `2027-04-0${i + 1}`, value: 1 })) });
    expect(c.progress(six, "2027-04-15")).toMatchObject({ pace: "on pace", share: 0.5, elapsed: 0.5, projected: 12, daysLeft: 15 });
    expect(c.progress(six, "2027-04-07").pace).toBe("ahead");
    expect(c.progress(six, "2027-05-01").pace).toBe("missed");
  });
  it("works for numbers that go down", () => {
    const debt = g({ kind: "year", period: "2027", measure: { type: "number", from: 60000, target: 30000, unit: "" }, log: [{ date: "2027-06-28", value: 48000 }] });
    expect(c.progress(debt, "2027-06-28")).toMatchObject({ value: 48000, share: 0.4, pace: "on pace" });
    expect(Math.round(c.progress(debt, "2027-06-28").projected!)).toBe(35531);
    expect(c.goalLine(debt, "2027-06-28")).toBe("48,000, on the way to 30,000. On pace");
    expect(c.progress(debt, "2027-08-15").pace).toBe("behind");
  });
  it("counts the daily things that fed a goal, through the smaller goals under it", () => {
    const year = g({ id: "y", kind: "year", period: "2027" }), week = g({ id: "w", kind: "week", period: "2027-04-11", parent: "a" }), month = g({ parent: "y" });
    const days = [blank("2027-04-06", { three: [{ id: "1", text: "", goal: "w", state: "done" }, { id: "2", text: "", goal: "w", state: "no" }, { id: "3", text: "", goal: null, state: "done" }] })];
    expect(c.fedBy(year, [year, month, week], days)).toEqual({ chosen: 2, done: 1 });
    expect(c.ladder(week, [year, month, week]).map((x) => x.id)).toEqual(["w", "a", "y"]);
  });
  it("passes a count up to bigger goals that count the same way, and no further", () => {
    const year = g({ id: "y", kind: "year", measure: { type: "tick" } }), month = g({ parent: "y" }), week = g({ id: "w", kind: "week", parent: "a", measure: { type: "times", target: 3 } });
    expect(c.record([year, month, week], "w", "2027-04-06").map((x) => x.log.length)).toEqual([0, 1, 1]);
  });
  it("counts one of the day's three once, however often it's ticked", () => {
    const month = g({}), week = g({ id: "w", kind: "week", period: "2027-04-11", parent: "a", measure: { type: "times", target: 3 } }), n = (gs: typeof month[]) => gs.map((x) => x.log.length);
    const t = (state: "done" | "partly" | null) => [{ id: "t1", text: "Run", goal: "w", state }];
    const once = c.recordThree([month, week], t(null), t("done"), "2027-04-06");
    expect(n(once)).toEqual([1, 1]);
    expect(once[1].log[0]).toEqual({ id: "t1", date: "2027-04-06", value: 1 });
    expect(n(c.recordThree(once, t(null), t("done"), "2027-04-06"))).toEqual([1, 1]); // the same tick, from another phone
    expect(c.recordThree(once, t("done"), t("done"), "2027-04-06")).toBe(once);
    expect(n(c.recordThree(once, t("done"), t("partly"), "2027-04-06"))).toEqual([0, 0]);
    expect(n(c.record(c.record(once, "w", "2027-04-06", 1, "x"), "w", "2027-04-06", 1, "y"))).toEqual([3, 3]); // two more runs, by hand
    expect(c.changedGoals([month, week], once).map(([k]) => k)).toEqual(["goal/a", "goal/w"]);
  });
  it("pushes an unfinished thing onto tomorrow, and still marks it moved when tomorrow is full", () => {
    const today = blank("2027-04-06", { closed: false, three: [{ id: "t1", text: "Ring the bank", goal: "w", state: null }] });
    const empty = blank("2027-04-07", { closed: false });
    const once = c.pushTask(today, empty, "t1")!;
    expect(once.today.three[0]).toMatchObject({ state: "moved", moves: 1 });
    expect(once.tomorrow.three).toEqual([{ id: "t1", text: "Ring the bank", goal: "w", state: null, moves: 1 }]);
    expect(once.placed).toBe(true);
    const open = blank("2027-04-07", { closed: false, three: [{ id: "a", text: "A", goal: null, state: null }, { id: "b", text: "B", goal: null, state: null }, { id: "c", text: "C", goal: null, state: null }] });
    const more = c.pushTask(today, open, "t1")!;
    expect(more.placed).toBe(true);
    expect(more.tomorrow.three).toHaveLength(4);
    const full = blank("2027-04-07", { closed: false, three: Array.from({ length: c.PLAN_MAX }, (_, i) => ({ id: `f${i}`, text: `F${i}`, goal: null, state: null })) });
    const again = c.pushTask(today, full, "t1")!;
    expect(again.placed).toBe(false);
    expect(again.tomorrow.three).toHaveLength(c.PLAN_MAX);
    expect(c.pushTask(once.today, once.tomorrow, "t1")).toBeNull();
    expect(c.pushTask({ ...today, closed: true }, empty, "t1")).toBeNull();
    expect(c.pushTask({ ...today, closed: true }, empty, "t1", true)?.today.three[0].state).toBe("moved");
  });
  it("rewrites a day's three, and keeps how each one stood", () => {
    const day = blank("2027-04-06", { closed: false, three: [{ id: "t1", text: "Ring the bank", goal: "w", state: "done" }, { id: "t2", text: "Walk", goal: null, state: null }] });
    expect(c.rewriteTask(day, "t1", "  Call the bank  ", "m").three[0]).toMatchObject({ text: "Call the bank", goal: "m", state: "done" });
    expect(c.rewriteTask(day, "t2", "   ", null).three.map((t) => t.id)).toEqual(["t1"]);
    expect(c.markTask(day, "t2", "moved").three[1].state).toBe("moved");
    const next = c.writePlan(day, [{ id: "t1", text: "Call the bank", goal: "w", state: null }, { id: "t3", text: "Read", goal: null, state: null }]);
    expect(next.three).toEqual([{ id: "t1", text: "Call the bank", goal: "w", state: "done" }, { id: "t3", text: "Read", goal: null, state: null }]);
  });
  it("keeps more than three things for a day, up to the cap", () => {
    const next = c.writeTomorrow(blank("2027-04-07", { closed: false }), [{ id: "1", text: "  One  ", goal: null, state: null }, { id: "2", text: "", goal: null, state: null }, { id: "3", text: "Three", goal: "w", state: null }, { id: "4", text: "Four", goal: null, state: null }]);
    expect(next.three.map((t) => t.text)).toEqual(["One", "Three", "Four"]);
    const many = c.writePlan(blank("2027-04-07", { closed: false }), Array.from({ length: c.PLAN_MAX + 2 }, (_, i) => ({ id: String(i), text: `Thing ${i}`, goal: null, state: null })));
    expect(many.three).toHaveLength(c.PLAN_MAX);
  });
  it("lists this week's goals, then this month's, for a daily review", () => {
    const week = g({ id: "w", kind: "week", period: "2027-04-11" });
    const month = g({ id: "m", kind: "month", period: "2027-04" });
    const dropped = g({ id: "d", kind: "week", period: "2027-04-11", dropped: true });
    const other = g({ id: "o", kind: "week", period: "2027-04-04" });
    expect(c.livingGoals([month, week, dropped, other], "2027-04-06", s).map((x) => x.id)).toEqual(["w", "m"]);
    expect(c.dayScore([{ id: "t1", text: "Run", goal: "w", state: "done" }, { id: "t2", text: "Write", goal: null, state: "partly" }])).toEqual({ planned: 2, done: 1, partly: 1, toward: 1 });
    expect(c.dayScore([])).toEqual({ planned: 0, done: 0, partly: 0, toward: 0 });
  });
  it("asks for goals that this year, quarter, month and week still lack, biggest first", () => {
    const year = g({ id: "y", kind: "year", period: "2027" });
    expect(c.missingGoals([], "2027-04-06", s)).toEqual(["year", "quarter", "month", "week"]);
    expect(c.missingGoals([year], "2027-04-06", s)).toEqual(["quarter", "month", "week"]);
  });
  it("brings goals onto the dashboard at the turn of the week, month, quarter and year", () => {
    expect(c.dueOn("2027-01-03", s)).toEqual(["week", "year"]); // Sunday, still in the year window
    expect(c.dueOn("2027-01-04", s)).toEqual(["week", "year"]); // Monday
    expect(c.dueOn("2027-01-06", s)).toEqual(["year"]);
    expect(c.dueOn("2027-01-29", s)).toEqual(["month"]);
    expect(c.dueOn("2027-01-31", s)).toEqual(["week", "month"]);
    expect(c.dueOn("2027-02-01", s)).toEqual(["week", "month"]);
    expect(c.dueOn("2027-03-31", s)).toEqual(["month", "quarter"]);
    expect(c.dueOn("2027-04-06", s)).toEqual([]);
    expect(c.dueOn("2027-12-26", s)).toEqual(["week", "year"]);
    expect(c.dueOn("2027-01-12", { ...s, weekEnds: 5 })).toEqual([]); // Tuesday, weeks end Friday
    expect(c.dueOn("2027-01-15", { ...s, weekEnds: 5 })).toEqual(["week"]); // Friday
    expect(c.dueOn("2027-01-16", { ...s, weekEnds: 5 })).toEqual(["week"]); // Saturday
  });
  it("keeps what was set against what happened", () => {
    const goal = g({ id: "w", kind: "week", period: "2027-01-17", measure: { type: "times", target: 3 }, log: [{ date: "2027-01-12", value: 1 }, { date: "2027-01-14", value: 1 }] });
    const check = c.goalCheck(goal, [goal], [blank("2027-01-12", { three: [{ id: "t1", text: "Run", goal: "w", state: "done" }] })], "2027-01-17", "carry");
    expect(check).toMatchObject({ value: 2, target: 3, pace: "behind", chosen: 1, done: 1, mark: "carry" });
    expect(c.checksFor([goal], [goal], [], "2027-01-17", { w: "let" })[0].mark).toBe("let");
  });
  it("gives half for partly", () => {
    const t = (state: "done" | "partly" | "no" | null) => ({ id: "", text: "", goal: null, state });
    expect(c.threeRate([blank("2027-01-01", { three: [t("done"), t("partly"), t("no"), t(null)] })])).toBe(0.5);
    expect(c.threeRate([blank("2027-01-01")])).toBeNull();
  });
});

describe("evenings", () => {
  const run = (from: string, n: number, skip: number[] = []) => Array.from({ length: n }, (_, i) => i).filter((i) => !skip.includes(i)).map((i) => blank(c.addDays(from, i)));
  it("keeps a week with five of seven", () => {
    const days = run("2027-01-04", 21, [2, 3, 9, 10]); // three weeks, two evenings off in the first two
    expect(c.evenings(days, "2027-01-24", 0)).toMatchObject({ total: 17, run: 3, best: 3, week: { closed: 7, spare: 2, kept: true } });
    const worse = run("2027-01-04", 21, [2, 3, 4]);
    expect(c.evenings(worse, "2027-01-24", 0)).toMatchObject({ run: 2, best: 2 });
  });
  it("doesn't count today as missed until it's over", () => {
    const days = run("2027-01-04", 9); // Monday 4 to Tuesday 12
    expect(c.evenings(days, "2027-01-13", 0).week).toEqual({ closed: 2, spare: 2, kept: false });
    expect(c.evenings(days, "2027-01-15", 0).week).toEqual({ closed: 2, spare: 0, kept: false });
  });
});

describe("patterns", () => {
  const factor = { id: "m", name: "Ran", on: (d: Day) => !!d.marks.m };
  const noise = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const year = (effect: number) => Array.from({ length: 200 }, (_, i) => { const on = noise(i, 1) < 0.4; return blank(c.addDays("2027-01-01", i), { marks: on ? { m: 1 } : {}, feel: Math.max(-2, Math.min(2, Math.round(noise(i, 2) * 3 - 1.5 + (on ? effect : 0)))) as Day["feel"] }); });
  it("finds a real one and says how big it is", () => {
    const [p] = c.patterns(year(1), [factor]);
    expect(p).toMatchObject({ id: "m" });
    expect(p.nWith + p.nWithout).toBe(200);
    expect(p.gap).toBeGreaterThan(0.6);
  });
  it("says nothing when there's nothing, or not enough", () => {
    expect(c.patterns(year(0), [factor])).toEqual([]);
    expect(c.patterns(year(1).slice(0, 59), [factor])).toEqual([]);
  });
});

describe("the made-up year", () => {
  const book = c.sampleBook();
  it("is the same every time", () => {
    expect(c.sampleBook()).toEqual(book);
    expect(book.days.filter((d) => d.closed)).toHaveLength(276);
    expect(c.hours(c.mean(c.sleeps(book.days)))).toBe("5h 39m");
  });
  it("shows only what was known on the day", () => {
    const b = c.asOf(book, "2026-09-08", false);
    expect(b.days.every((d) => d.date <= "2026-09-08")).toBe(true);
    expect(b.days.at(-1)).toMatchObject({ date: "2026-09-08", closed: false, feel: null });
    expect(b.things.find((t) => t.id === "wedding")).toMatchObject({ state: "running", end: null });
    expect(b.things.some((t) => t.id === "podcast")).toBe(false);
    expect(b.goals.flatMap((g) => g.log).every((e) => e.date < "2026-09-08")).toBe(true);
    expect(b.forecasts.filter((f) => f.outcome).map((f) => f.id)).toEqual(["f1", "f2", "f3"]);
  });
  it("sums up a month and compares the same number of days", () => {
    const b = c.asOf(book, "2026-09-08", true), { now, prev } = c.digestOf(b, "month", "2026-09", "2026-09-08");
    expect(now.possible).toBe(8);
    expect(prev!.possible).toBe(8);
    expect(prev!.from).toBe("2026-08-01");
    expect(c.gathered(b, "month", "2026-09", "2026-09-08")).toMatchObject({ of: 30, weeks: 1 });
  });
  it("finds what the year was built with, and calls the bad one bad", () => {
    const b = c.asOf(book, "2026-09-08", true), p = c.patterns(b.days, c.factorsFor(b, b.days));
    const ids = p.map((x) => x.id);
    expect(ids).toEqual(expect.arrayContaining(["mark-run", "sleep", "thing-wedding"]));
    expect(p.find((x) => x.id === "thing-wedding")!.gap).toBeLessThan(0);
  });
  it("marks milestones once, and never takes one back", () => {
    const early = c.milestones(c.asOf(book, "2026-09-08", true), "2026-09-08"), late = c.milestones(book, "2026-12-31");
    for (const m of early.filter((x) => x.at)) expect(late.find((x) => x.id === m.id)!.at).toBe(m.at);
    expect(late.find((m) => m.id === "back")!.at).toBe("2026-10-27");
    expect(late.find((m) => m.id === "ev-100")!.at).toBeTruthy();
    expect(c.nextUp(late).length).toBeGreaterThan(0);
  });
  it("makes the Wrap, and a small one for a thin year", () => {
    const w = c.wrap(book, 2026, "2026-12-31", "The year of saying yes");
    expect(w.map((x) => x.id)).toEqual(["evenings", "sky", "months", "weekdays", "people", "things", "opened", "goals", "marks", "numbers", "pattern", "lines", "forecasts", "title"]);
    expect((w[1].data as { rays: unknown[] }).rays).toHaveLength(365);
    expect(w.find((x) => x.id === "months")).toMatchObject({ title: "June was the best of it", text: "October was the hardest." });
    expect(w.filter((x) => x.safe).map((x) => x.id)).toEqual(["evenings", "sky", "months", "weekdays", "opened"]); // the ones with nothing of theirs in the words or the picture
    expect(c.wrap({ ...book, days: book.days.slice(0, 10) }, 2026, "2026-12-31", "")).toHaveLength(1);
    expect(c.wrap({ ...book, days: book.days.filter((d) => d.closed).slice(0, 25) }, 2026, "2026-12-31", "").length).toBeGreaterThan(1);
  });
});

describe("tonight's question", () => {
  const book = c.sampleBook();
  const with_ = (days: Day[]) => ({ ...book, days, goals: [], things: [], people: [] });
  const run = (from: string, n: number, more: Partial<Day> = {}) => Array.from({ length: n }, (_, i) => blank(c.addDays(from, i), more));
  it("welcomes people back before anything else", () => {
    expect(c.ask(with_(run("2027-01-04", 5)), "2027-01-14", 2).text).toBe("Good to see you. It’s been 5 evenings. What were they full of?");
  });
  it("notices a thing that keeps moving", () => {
    const days = [...run("2027-01-04", 5), blank("2027-01-09", { closed: false, three: [{ id: "x", text: "Ring the bank", goal: null, state: "moved", moves: 2 }] })];
    expect(c.ask(with_(days), "2027-01-09", 0).text).toContain("“Ring the bank” has moved twice.");
  });
  it("asks for three glad things once a week, and doesn't repeat a general one for four weeks", () => {
    expect(c.ask(with_(run("2027-01-04", 6)), "2027-01-10", 0).id).toBe("w-glad");
    const days: Day[] = [];
    for (let i = 0; i < 28; i++) { const d = c.addDays("2027-01-04", i), q = c.ask(with_(days), d, 0); days.push(blank(d, { asked: { id: q.id, answer: "" } })); }
    const general = days.map((d) => d.asked!.id).filter((id) => id.startsWith("g-"));
    expect(new Set(general).size).toBe(general.length);
  });
  it("respects “Don’t ask this again”, and only asks after people they chose", () => {
    const quiet = c.ask(with_(run("2027-01-04", 6)), "2027-01-10", 0, ["w-glad"]);
    expect(quiet.id).not.toBe("w-glad");
    const b = { ...with_(run("2027-01-05", 40)), people: [{ id: "a", name: "Ada", want: null }, { id: "b", name: "Ben", want: "more" as const }] };
    expect(c.ask(b, "2027-02-16", 0).text).toBe("You wanted more time with Ben. When could that be?");
  });
  it("sees a heavy spell, and only a long one", () => {
    expect(c.heavySpell(with_(run("2027-01-01", 14, { feel: -1 })), "2027-01-14")).toBe(true);
    expect(c.heavySpell(with_([...run("2027-01-01", 9, { feel: -2 }), ...run("2027-01-10", 5)]), "2027-01-14")).toBe(false);
    expect(c.heavySpell(with_(run("2027-01-09", 6, { feel: -2 })), "2027-01-14")).toBe(false); // too few to go on
    expect(c.heavySpell(c.asOf(book, "2026-10-15", false), "2026-10-15")).toBe(true); // the made-up year's October
  });
});

describe("pictures", () => {
  it("draws a ray a day, out for better and in for harder", () => {
    const k = c.sky([2, -2, 0, null, undefined], 700);
    expect(k.paths.up2.match(/M/g)).toHaveLength(1);
    expect(k.paths.down2.match(/M/g)).toHaveLength(1);
    expect(k.gaps).toHaveLength(1);
    expect(k.ahead).toHaveLength(1);
    expect(k.sun!.i).toBe(3);
    const far = (d: string) => Math.max(...[...d.matchAll(/([\d.]+) ([\d.]+)/g)].map(([, x, y]) => Math.hypot(+x - k.cx, k.cy - +y)));
    expect(far(k.paths.up2)).toBeCloseTo(k.R + k.out, 0);
    expect(far(k.paths.down2)).toBeCloseTo(k.R, 0);
  });
  it("fits a phone and a wide screen, and knows which day is under a finger", () => {
    for (const w of [320, 390, 760, 1160]) {
      const k = c.sky(Array(365).fill(2), w), xs = [...k.paths.up2.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].flatMap(([, x, y]) => [+x, k.w - +x, +y]);
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
      const p = k.label(200, k.R);
      expect(k.hit(p.x, p.y)).toBe(200);
      expect(k.hit(k.cx, k.cy)).toBeNull();
    }
  });
  it("breaks a line where there's nothing to draw", () => {
    const l = c.line([0, 1, null, null, -1, 0], 100, 40, -2, 2);
    expect(l.d.match(/M/g)).toHaveLength(2);
    expect(l.index(99)).toBe(5);
    expect(c.columns([1, null, -1], 90, 40).map((x) => !!x.d)).toEqual([true, false, true]);
  });
});

describe("filling the yearly review", () => {
  it("carries the year over and leaves the first question alone", () => {
    const y = c.yearStart(c.sampleBook(), 2026);
    expect(y.answers["gather.recall"]).toBeUndefined();
    expect(y.answers["gather.month.06.text"]).toContain("the lake");
    expect(y.answers["gather.month.06.feel"]).toBe(2);
    expect(y.answers["gather.month.10.feel"]).toBe(-1);
    expect(y.answers["ledger.area.rest.matters"]).toBe(8);
    expect(y.things.find((t) => t.name === "Half marathon")).toMatchObject({ start: "05", end: "09", state: "finished" });
    expect(y.things.find((t) => t.name === "Choir")!.start).toBe("before");
    expect(y.numbers).toContainEqual({ name: "Savings", start: 18000, now: 41000 });
    expect(y.replays).toHaveLength(3);
    expect(y.wins).toContain("Run a half marathon");
    expect(y.pack.evenings).toBeGreaterThan(200);
    expect(y.pack.goals.length).toBeGreaterThan(10);
    expect(y.pack.checks.length).toBeGreaterThan(10);
  });
});

describe("the year pack", () => {
  it("gathers the evenings, the goals and each closed review", () => {
    const book = c.sampleBook();
    const week = book.weeks[0];
    const packed = { ...book, weeks: [{ ...week, checks: [{ id: "g1", text: "Run three times", kind: "week" as const, period: week.period, value: 3, from: 0, target: 3, share: 1, pace: "done" as const, chosen: 3, done: 3, mark: "done" as const }] }, ...book.weeks.slice(1)] };
    const p = c.yearPack(packed, 2026, "2026-12-31");
    expect(p.evenings).toBeGreaterThan(200);
    expect(p.weeks.length).toBeGreaterThan(40);
    expect(p.months).toHaveLength(12);
    expect(p.checks[0]).toMatchObject({ text: "Run three times", mark: "done" });
    expect(c.yearPack(book, 2026, "2026-12-31").checks.length).toBeGreaterThan(10); // no snapshot yet: work it out from the goals
  });
});

describe("what Claude is sent", () => {
  const book = c.sampleBook();
  it("is that stretch and nothing else", () => {
    const w = c.writingFor(book, "week", "2026-09-06", "2026-09-06");
    expect(w).toContain("They wrote: Eighteen kilometres.");
    expect(w).toContain("Noticed: Every good day this week had a run or Dad in it.");
    expect(w).toContain("- Thursday group: Done");
    expect(w).not.toContain("2026-09-07");
    expect(w).not.toContain("2026-08-30");
  });
  it("waits until there's enough to read", () => {
    expect(c.enoughToRead(book, "week", "2026-09-06")).toBe(true);
    expect(c.enoughToRead({ ...book, days: book.days.filter((d) => d.date > "2026-09-04") }, "week", "2026-09-06")).toBe(false);
  });
  it("gets shorter in proportion as the stretch gets longer", () => {
    const n = (k: "week" | "month" | "quarter", p: string) => c.writingFor(book, k, p, "2026-12-31").length / 4;
    expect(n("week", "2026-09-06")).toBeLessThan(1200);
    expect(n("month", "2026-09")).toBeLessThan(4000);
    expect(n("quarter", "2026-Q3")).toBeLessThan(5000);
    console.log("rough tokens:", Math.round(n("week", "2026-09-06")), Math.round(n("month", "2026-09")), Math.round(n("quarter", "2026-Q3")));
  });
});
