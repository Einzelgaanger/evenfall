// goals.ts
// How far along a goal is, and whether that's far enough for today.
import type { DateKey, Day, Goal, GoalCheck, GoalMark, Settings, Task } from "./types";

import { daysBetween, firstDay, lastDay, periodOf, weekday } from "./schedule";

export const PLAN_MAX = 12; // a day can hold more than three things, up to this

export type Pace = "done" | "ahead" | "on pace" | "behind" | "missed" | "dropped" | "open"; // "open" is a tick goal that isn't ticked

export function progress(goal: Goal, today: DateKey) {
  const start = firstDay(goal.kind, goal.period), end = lastDay(goal.kind, goal.period);
  const length = daysBetween(start, end) + 1;
  const gone = Math.min(length, Math.max(0, daysBetween(start, today) + 1));
  const elapsed = gone / length;
  const log = goal.log.filter((e) => e.date <= today).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)); // two phones can add entries out of order
  const m = goal.measure;

  const from = m.type === "number" ? m.from : 0;
  const target = m.type === "tick" ? 1 : m.target;
  const value = m.type === "number" ? (log.length ? log[log.length - 1].value : m.from) : log.reduce((n, e) => n + e.value, 0);
  const share = target === from ? 1 : Math.min(1, Math.max(0, (value - from) / (target - from))); // works for "bring it down" goals too
  const daysLeft = Math.max(0, length - gone);

  let pace: Pace;
  if (goal.dropped) pace = "dropped";
  else if (share >= 1) pace = "done";
  else if (today > end) pace = "missed";
  else if (m.type === "tick") pace = "open";
  else {
    // Behind means a whole step behind, so "0 of 2 on Tuesday" isn't a problem yet.
    const step = m.type === "times" ? 1 / target : 0.1;
    const gap = share - elapsed;
    pace = gap >= step ? "ahead" : gap > -step ? "on pace" : "behind";
  }

  // Where it lands if they carry on like this. Nothing in the first quarter of the period: too early to say.
  const projected = m.type === "tick" || elapsed < 0.25 || pace === "done" || pace === "dropped" ? null : from + (value - from) / elapsed;
  return { value, from, target, share, elapsed, daysLeft, pace, projected };
}

// The chain above a goal: week, month, quarter, year.
export function ladder(goal: Goal, all: Goal[]) {
  const out = [goal];
  for (let g: Goal | undefined = goal; g?.parent && out.length < 5; ) {
    g = all.find((x) => x.id === g!.parent);
    if (g) out.push(g);
  }
  return out;
}
// Log something once and it counts all the way up: a run ticks this week's three, the month's twelve, and so on.
// Only goals that count times pass it up. A parent that's a number or a tick is only ever moved by the person.
// entry names it. Add one makes a new name each time, so two runs stay two. One of the day's three uses its own id (recordThree, below).
export function record(goals: Goal[], id: string, date: DateKey, value = 1, entry?: string): Goal[] {
  const add = new Set([id]);
  for (let g = goals.find((x) => x.id === id); g?.parent && g.measure.type === "times"; ) {
    g = goals.find((x) => x.id === g!.parent);
    if (g?.measure.type !== "times" || add.has(g.id)) break;
    add.add(g.id);
  }
  return goals.map((g) => (add.has(g.id) && !(entry && g.log.some((e) => e.id === entry)) ? { ...g, log: [...g.log, { ...(entry && { id: entry }), date, value }] } : g));
}
export const unrecord = (goals: Goal[], entry: string): Goal[] => goals.map((g) => (g.log.some((e) => e.id === entry) ? { ...g, log: g.log.filter((e) => e.id !== entry) } : g));
// What changed in a day's three, counted towards their goals. Each counts under its own id, so ticking one twice, taking the tick
// away, or ticking it on two phones with no signal always comes out right.
export function recordThree(goals: Goal[], before: Task[], after: Task[], date: DateKey): Goal[] {
  const was = new Set(before.filter((t) => t.state === "done").map((t) => t.id));
  for (const t of after) {
    if (t.state !== "done" && was.has(t.id)) goals = unrecord(goals, t.id);
    if (t.state === "done" && !was.has(t.id) && goals.find((g) => g.id === t.goal)?.measure.type === "times") goals = record(goals, t.goal!, date, 1, t.id);
  }
  return goals;
}
// The goal and everything that serves it.
export function family(goal: Goal, all: Goal[]): Set<string> {
  const ids = new Set([goal.id]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const g of all) if (g.parent && ids.has(g.parent) && !ids.has(g.id)) { ids.add(g.id); grew = true; }
  }
  return ids;
}
// How many of the daily three went to this goal, directly or through smaller ones.
export function fedBy(goal: Goal, all: Goal[], days: Day[]) {
  const ids = family(goal, all);
  const start = firstDay(goal.kind, goal.period), end = lastDay(goal.kind, goal.period);
  const tasks = days.filter((d) => d.date >= start && d.date <= end).flatMap((d) => d.three.filter((t) => t.goal && ids.has(t.goal)));
  return { chosen: tasks.length, done: tasks.filter((t) => t.state === "done").length };
}

// "Done" is 1, "partly" is a half. Nothing planned means nothing to count.
export function threeRate(days: Day[]) {
  const all = days.flatMap((d) => d.three).filter((t) => t.state !== null);
  if (!all.length) return null;
  return all.reduce((n, t) => n + (t.state === "done" ? 1 : t.state === "partly" ? 0.5 : 0), 0) / all.length;
}

// Move one of today's three onto tomorrow. Today's copy stays, marked moved. Tomorrow takes it if there is room.
// `open` lets a review carry a thing on even after the day was closed, when someone is changing it.
export function pushTask(today: Day, tomorrow: Day, id: string, open = false) {
  if (today.closed && !open) return null;
  const task = today.three.find((t) => t.id === id);
  if (!task || task.state === "done" || task.state === "moved") return null;
  const moves = (task.moves ?? 0) + 1;
  const three = today.three.map((t) => (t.id === id ? { ...t, state: "moved" as const, moves } : t));
  const already = tomorrow.three.some((t) => t.id === id || t.text === task.text);
  const room = tomorrow.three.filter((t) => t.text.trim()).length < PLAN_MAX;
  const next = already || !room ? tomorrow.three : [...tomorrow.three, { id: task.id, text: task.text, goal: task.goal, state: null, moves }];
  return { today: { ...today, three }, tomorrow: { ...tomorrow, three: next }, placed: !already && room };
}

// Rewrite one of a day's three. Empty text takes it off the list.
export function rewriteTask(day: Day, id: string, text: string, goal: string | null): Day {
  const next = text.trim();
  if (!next) return { ...day, three: day.three.filter((t) => t.id !== id) };
  return { ...day, three: day.three.map((t) => (t.id === id ? { ...t, text: next, goal } : t)) };
}

export function markTask(day: Day, id: string, state: Task["state"]): Day {
  return { ...day, three: day.three.map((t) => (t.id === id ? { ...t, state } : t)) };
}

// Today's or tomorrow's plan. A thing already on the day keeps how it stood.
export function writePlan(day: Day, three: Task[]): Day {
  const was = new Map(day.three.map((t) => [t.id, t]));
  return {
    ...day,
    three: three.filter((t) => t.text.trim()).slice(0, PLAN_MAX).map((t) => {
      const old = was.get(t.id);
      return { id: t.id, text: t.text.trim(), goal: t.goal, state: old?.state ?? t.state ?? null, ...(t.moves || old?.moves ? { moves: t.moves ?? old?.moves } : {}) };
    }),
  };
}

// Tomorrow's plan, written tonight or edited the next day.
export function writeTomorrow(tomorrow: Day, three: Task[]): Day {
  return writePlan(tomorrow, three.map((t) => ({ ...t, state: t.state ?? null })));
}

// The week's goals, then the month's, for the stretch today sits in. Dropped ones are left out.
export function livingGoals(goals: Goal[], today: DateKey, s: Settings): Goal[] {
  return (["week", "month"] as const).flatMap((kind) => goals.filter((g) => g.kind === kind && g.period === periodOf(kind, today, s) && !g.dropped));
}

// How today's three went: planned, done, partly, and how many were tied to a goal.
export function dayScore(three: Task[]) {
  const planned = three.filter((t) => t.text.trim());
  return { planned: planned.length, done: planned.filter((t) => t.state === "done").length, partly: planned.filter((t) => t.state === "partly").length, toward: planned.filter((t) => t.goal).length };
}

// Which levels still have no goal for the period today sits in. Biggest first, so a new year is asked for first.
export function missingGoals(goals: Goal[], today: DateKey, s: Settings): Goal["kind"][] {
  return (["year", "quarter", "month", "week"] as const).filter((kind) => !goals.some((g) => g.kind === kind && g.period === periodOf(kind, today, s) && !g.dropped));
}

// Sunday and Monday for the week, the turn of the month, the last days of a quarter, and the year review window.
// Today uses this so new goals are asked for when a stretch is starting or ending, not every morning.
export function dueOn(today: DateKey, s: Settings): Goal["kind"][] {
  const out: Goal["kind"][] = [];
  const start = ((s.weekEnds + 1) % 7) as Settings["weekEnds"];
  if (weekday(today) === s.weekEnds || weekday(today) === start) out.push("week");
  const monthEnd = lastDay("month", periodOf("month", today, s));
  if (+today.slice(8) <= 2 || daysBetween(today, monthEnd) <= 2) out.push("month");
  const q = periodOf("quarter", today, s);
  if (daysBetween(today, lastDay("quarter", q)) <= 3 || daysBetween(firstDay("quarter", q), today) <= 1) out.push("quarter");
  if (today.slice(5) >= "12-26" || today.slice(5) <= "01-07") out.push("year");
  return out;
}

// What was set, against what happened, ready to keep with the closed review.
export function goalCheck(goal: Goal, all: Goal[], days: Day[], today: DateKey, mark: GoalMark = null): GoalCheck {
  const p = progress(goal, today), fed = fedBy(goal, all, days);
  return { id: goal.id, text: goal.text, kind: goal.kind, period: goal.period, value: p.value, from: p.from, target: p.target, share: p.share, pace: p.pace, chosen: fed.chosen, done: fed.done, mark };
}
export const checksFor = (goals: Goal[], all: Goal[], days: Day[], today: DateKey, marked: Record<string, GoalMark>) =>
  goals.map((g) => goalCheck(g, all, days, today, marked[g.id] ?? (g.dropped || progress(g, today).pace === "done" ? (g.dropped ? "let" : "done") : null)));

export const goalLine = (goal: Goal, today: DateKey) => {
  const p = progress(goal, today), m = goal.measure;
  const n = (x: number) => (Number.isInteger(x) ? x : +x.toFixed(1)).toLocaleString("en-GB");
  const unit = m.type === "number" && m.unit ? ` ${m.unit}` : "";
  const amount = m.type === "tick" ? (p.pace === "done" ? "Done" : "Not yet")
    : m.type === "number" && m.target < m.from ? `${n(p.value)}${unit}, on the way to ${n(p.target)}` // "48,000 of 30,000" reads wrong when it's going down
    : `${n(p.value)} of ${n(p.target)}${unit}`;
  const words: Record<Pace, string> = { done: "", open: "", dropped: "Let go", missed: "Didn’t happen", ahead: "Ahead", "on pace": "On pace", behind: "Behind" };
  return words[p.pace] ? `${amount}. ${words[p.pace]}` : amount;
};
