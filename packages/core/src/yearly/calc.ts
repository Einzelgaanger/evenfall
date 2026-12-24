// lib/calc.ts
// Every number and computed sentence on the site comes from this file.
// No React, no storage, and no reading the clock: pass dates in, so tests can too.

export type Month = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12";
export type Feel = -2 | -1 | 0 | 1 | 2;

export type Thing = {
  id: string;
  name: string;
  start: "before" | Month | null; // null means "not sure"
  end: Month | null; // null means "still going"
  state: "running" | "stalled" | "idea" | "finished" | "stopped" | null;
  hours: number | null; // hours in a normal week, while it was going
  feel: Feel | null;
  fate?: "keep" | "park" | "hand" | "end" | null; // decided later, in Commit
  fateHours?: number | null;
};
export type Area = { id: string; name: string; matters: number | null; got: number | null };
export type Week = {
  sleep: number | null; // a night
  living: number | null; // a day
  people: number | null; // a week, like the two below
  body: number | null;
  rest: number | null;
};
export type Forecast = { chance: number | null; outcome: "yes" | "no" | null };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const named = (t: Thing) => t.name.trim() !== "";
export const trim1 = (n: number) => String(Number(n.toFixed(1))); // 45 -> "45", 4.50 -> "4.5"
const ten = (n: number) => (Math.round(n / 10) * 10).toLocaleString("en-GB"); // 654 -> "650"
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/* ---- dates ---- */

// October to December: close this year. Any other month: close last year.
export const defaultPastYear = (today: Date) => (today.getMonth() >= 9 ? today.getFullYear() : today.getFullYear() - 1);

// Evenings left in the year being closed, counting tonight. 0 outside December.
export const eveningsLeft = (today: Date, past: number) =>
  today.getFullYear() === past && today.getMonth() === 11 ? 32 - today.getDate() : 0;

export const checkInDates = (next: number) => [`${next}-03-31`, `${next}-06-30`, `${next}-09-30`, `${next}-12-31`];

/* ---- the ledger ---- */

export const isOpen = (t: Thing) => !t.end && t.state !== "finished" && t.state !== "stopped";

export function ledger(things: Thing[]) {
  const all = things.filter(named);
  const open = all.filter(isOpen);
  const started = all.filter((t) => t.start !== null && t.start !== "before");
  const timed = open.filter((t) => (t.hours ?? 0) > 0);
  return {
    listed: all.length,
    open: open.length,
    started: started.length,
    finished: started.filter((t) => t.state === "finished").length, // of the ones started this year
    fresh: started.filter(isOpen).length, // started this year and still open: the bright arcs
    timed: timed.length,
    hours: sum(timed.map((t) => t.hours!)),
  };
}

export function ledgerSentence(things: Thing[], past: number) {
  const s = ledger(things);
  if (!s.listed) return "";
  const out = [`${s.open} still open.`];
  if (s.started) out.push(`You started ${s.started} in ${past} and finished ${s.finished || "none"} of those.`);
  if (s.timed === 1) out.push(`The one you’ve put hours on takes ${trim1(s.hours)} a week.`);
  if (s.timed > 1) out.push(`The ${s.timed} you’ve put hours on take ${trim1(s.hours)} a week.`);
  return out.join(" ");
}

// Which part of the year it covered, as fractions of 12 months. Null when we can't tell.
export function span(t: Thing): [number, number] | null {
  if (t.start === null) return null;
  const from = t.start === "before" ? 0 : (Number(t.start) - 1) / 12;
  const to = t.end ? Number(t.end) / 12 : isOpen(t) ? 1 : null; // over, but no end month given
  return to !== null && to > from ? [from, to] : null;
}

// Hours over the whole year, split by what each thing did to you.
export function yearHours(things: Thing[]) {
  const out = { drained: 0, fed: 0, neither: 0, counted: 0, leftOut: 0 };
  for (const t of things.filter(named)) {
    if (!t.hours) continue;
    const s = span(t);
    if (!s || t.feel === null) { out.leftOut++; continue; }
    const h = t.hours * 52 * (s[1] - s[0]);
    out[t.feel < 0 ? "drained" : t.feel > 0 ? "fed" : "neither"] += h;
    out.counted++;
  }
  return out;
}

export function yearHoursSentence(things: Thing[], past: number) {
  const y = yearHours(things);
  if (y.counted < 3) return "";
  const left = y.leftOut ? ` ${y.leftOut} left out, because a month or a rating is missing.` : "";
  return `At that pace, about ${ten(y.fed)} hours of ${past} went to things that fed you and about ${ten(y.drained)} to things that drained you.${left}`;
}

/* ---- months ---- */

export function monthsSentence(feel: (number | null)[]) {
  const rated = feel.flatMap((v, i) => (v === null ? [] : [{ v, name: MONTHS[i] }]));
  if (rated.length < 6) return "";
  const top = Math.max(...rated.map((m) => m.v)), low = Math.min(...rated.map((m) => m.v));
  if (top === low) return "Every month felt about the same.";
  const at = (v: number) => rated.filter((m) => m.v === v).map((m) => m.name);
  const say = (ms: string[], one: string, many: string, tie: string) =>
    ms.length === 1 ? `${one} ${ms[0]}.` : ms.length <= 3 ? `${many} ${list(ms)}.` : `${ms.length} months tie for ${tie}.`;
  return `${say(at(top), "Your best month was", "Your best months were", "best")} ${say(at(low), "The hardest was", "The hardest were", "hardest")}`;
}

/* ---- areas of life ---- */

// Widest shortfall first. When two tie, the one that matters more comes first.
export const gaps = (areas: Area[]) =>
  areas
    .filter((a) => a.matters !== null && a.got !== null)
    .map((a) => ({ ...a, gap: a.got! - a.matters! }))
    .sort((x, y) => x.gap - y.gap || y.matters! - x.matters!);

export const widest = (areas: Area[]) => {
  const g = gaps(areas)[0];
  return g && g.gap < 0 ? g : null;
};
export const gapLabel = (gap: number) => (gap === 0 ? "even" : (gap > 0 ? "+" : "−") + Math.abs(gap)); // mark it from −3 down

/* ---- next year's week ---- */

export function weekLeft(w: Week): number | null {
  if (Object.values(w).every((v) => v === null)) return null;
  return 168 - 7 * ((w.sleep ?? 0) + (w.living ?? 0)) - (w.people ?? 0) - (w.body ?? 0) - (w.rest ?? 0);
}

export const COMFORT = 0.8; // our rule of thumb, not a finding: keep a fifth spare for the weeks that go wrong

export function plan(w: Week, things: Thing[]) {
  const left = weekLeft(w);
  const open = things.filter((t) => named(t) && isOpen(t));
  const kept = open.filter((t) => t.fate === "keep");
  const hours = sum(kept.map((t) => t.fateHours ?? 0));
  const state = left === null ? "no-week" : hours > left ? "over" : hours > left * COMFORT ? "tight" : "fits";
  return { left, comfortable: left === null ? null : Math.max(0, left * COMFORT), hours, kept: kept.length, undecided: open.filter((t) => !t.fate).length, state } as const;
}

export function planSentence(w: Week, things: Thing[]) {
  const p = plan(w, things);
  const kept = `${p.kept} kept, ${trim1(p.hours)} hours a week`;
  const rest = p.undecided ? ` ${p.undecided} still to decide.` : "";
  if (p.left === null) return `${kept}.${rest}`;
  if (p.state === "over") return `${kept} against the ${trim1(p.left)} you have. ${trim1(p.hours - p.left)} over, so something has to move.${rest}`;
  if (p.state === "tight") return `${kept} of the ${trim1(p.left)} you have. It fits, with ${trim1(p.left - p.hours)} spare for a bad week.${rest}`;
  return `${kept} of the ${trim1(p.left)} you have.${rest}`;
}

/* ---- goals and forecasts ---- */

// A goal written as something to avoid. Only ever a hint: never block on it.
export const isAvoiding = (goal: string) =>
  /^(i will |i’ll |i'll )?(stop|quit|avoid|not |never|no more|don[’']?t|do not|less |cut (out|down|back))/i.test(goal.trim());

const withChance = (f: Forecast[]) => f.filter((x) => x.chance !== null);

// How many should come true, by the person's own numbers.
export const expected = (f: Forecast[]) => sum(withChance(f).map((x) => x.chance!)) / 100;

export function score(f: Forecast[]) {
  const done = withChance(f).filter((x) => x.outcome !== null);
  if (!done.length) return null;
  const p = done.map((x) => x.chance! / 100), o = done.map((x) => (x.outcome === "yes" ? 1 : 0));
  const said = mean(p), happened = mean(o);
  return { n: done.length, brier: mean(p.map((x, i) => (x - o[i]) ** 2)), said, happened, lean: said - happened };
}

export function scoreSentence(f: Forecast[]) {
  const s = score(f);
  if (!s) return "";
  const base = `Your score is ${s.brier.toFixed(2)} over ${s.n} forecast${s.n === 1 ? "" : "s"}. Zero is perfect, and saying 50% to everything scores 0.25.`;
  if (s.n < 5 || Math.abs(s.lean) < 0.1) return base;
  const pc = (x: number) => `${Math.round(x * 100)}%`;
  return `${base} You said ${pc(s.said)} on average and ${pc(s.happened)} came true, so you lean ${s.lean > 0 ? "hopeful" : "cautious"}.`;
}
