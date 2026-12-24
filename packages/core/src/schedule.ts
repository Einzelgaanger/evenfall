// schedule.ts
// When each review unlocks, how long it stays open, and which reminders to set.
// Everything is in the person's own calendar and clock, so travel and clock changes can't open a review early.
import type { DateKey, Kind, Moment, Settings } from "./types";

/* ---- calendar sums, done on whole days ---- */
const DAY = 86_400_000;
export const toNum = (d: DateKey) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / DAY;
export const fromNum = (n: number): DateKey => new Date(n * DAY).toISOString().slice(0, 10);
export const addDays = (d: DateKey, n: number) => fromNum(toNum(d) + n);
export const daysBetween = (a: DateKey, b: DateKey) => toNum(b) - toNum(a);
export const weekday = (d: DateKey) => new Date(toNum(d) * DAY).getUTCDay(); // 0 is Sunday
const pad = (n: number) => String(n).padStart(2, "0");
const lastOfMonth = (y: number, m: number): DateKey => new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); // m is 1 to 12
export const before = (a: Moment, b: Moment) => a.date < b.date || (a.date === b.date && a.minutes < b.minutes);
export const minutesUntil = (from: Moment, to: Moment) => daysBetween(from.date, to.date) * 1440 + to.minutes - from.minutes;

/* ---- periods ---- */

// The period a date falls in. Weeks are named by their last day.
export function periodOf(kind: Kind, d: DateKey, s: Settings): string {
  const y = d.slice(0, 4), m = +d.slice(5, 7);
  if (kind === "day") return d;
  if (kind === "week") return addDays(d, (s.weekEnds - weekday(d) + 7) % 7);
  if (kind === "month") return `${y}-${pad(m)}`;
  if (kind === "quarter") return `${y}-Q${Math.ceil(m / 3)}`;
  return y;
}
export function lastDay(kind: Kind, period: string): DateKey {
  const y = +period.slice(0, 4);
  if (kind === "day" || kind === "week") return period;
  if (kind === "month") return lastOfMonth(y, +period.slice(5, 7));
  if (kind === "quarter") return lastOfMonth(y, +period.slice(6) * 3);
  return `${y}-12-31`;
}
export function firstDay(kind: Kind, period: string): DateKey {
  if (kind === "day") return period;
  if (kind === "week") return addDays(period, -6);
  if (kind === "month") return `${period}-01`;
  if (kind === "quarter") return `${period.slice(0, 4)}-${pad(+period.slice(6) * 3 - 2)}-01`;
  return `${period}-01-01`;
}
export const nextPeriod = (kind: Kind, period: string, s: Settings) => periodOf(kind, addDays(lastDay(kind, period), 1), s);

/* ---- opening and closing ---- */

// The evening of its last day. The year opens on 26 December, so there's time to do it before New Year.
export const opensAt = (kind: Kind, period: string, s: Settings): Moment =>
  ({ date: kind === "year" ? `${period}-12-26` : lastDay(kind, period), minutes: s.opens });

// Each review stays open until the next of its kind opens. The year stays open to the end of January.
export const closesAt = (kind: Kind, period: string, s: Settings): Moment =>
  kind === "year" ? { date: `${+period + 1}-02-01`, minutes: 0 } : opensAt(kind, nextPeriod(kind, period, s), s);

// The Wrap needs the whole year, so it opens on its last evening.
export const wrapOpens = (year: number, s: Settings): Moment => ({ date: `${year}-12-31`, minutes: s.opens });

export type State = "locked" | "open" | "done" | "missed";
export function stateOf(kind: Kind, period: string, now: Moment, s: Settings, done: boolean): State {
  if (done) return "done";
  if (before(now, opensAt(kind, period, s))) return "locked";
  return before(now, closesAt(kind, period, s)) ? "open" : "missed";
}

// The day being closed right now. At 1 am it's still last night's.
export const currentDay = (now: Moment, s: Settings): DateKey => (now.minutes >= s.opens ? now.date : addDays(now.date, -1));

const LONG: Exclude<Kind, "day">[] = ["year", "quarter", "month", "week"]; // biggest first
type Done = (kind: Kind, period: string) => boolean;

// The one longer review that opens on this evening, if any. The bigger one takes the smaller ones with it.
export function longOn(date: DateKey, s: Settings): { kind: Exclude<Kind, "day">; period: string } | null {
  if (date.slice(5) === "12-31") return { kind: "year", period: date.slice(0, 4) }; // December and the last quarter belong to the year
  for (const kind of LONG) {
    const period = periodOf(kind, date, s);
    if (opensAt(kind, period, s).date === date) return { kind, period };
  }
  return null;
}
// The bigger review that takes this one's place, or null if it stands alone.
export function foldedInto(kind: Exclude<Kind, "day">, period: string, s: Settings) {
  const long = longOn(opensAt(kind, period, s).date, s);
  return long && long.kind !== kind ? long : null;
}

// The other way round: the smaller reviews this one takes with it, biggest first. The quarter always holds its last month,
// and either can hold the week. The person still sets goals for each of them, on extra screens at the end.
export function folds(kind: Kind, period: string, s: Settings): { kind: "week" | "month"; period: string }[] {
  if (kind !== "month" && kind !== "quarter") return []; // the year has its own form
  const date = opensAt(kind, period, s).date;
  const out: { kind: "week" | "month"; period: string }[] = [];
  if (kind === "quarter") out.push({ kind: "month", period: periodOf("month", date, s) });
  if (weekday(date) === s.weekEnds) out.push({ kind: "week", period: date });
  return out;
}

// What to put in front of someone when they open the app.
export function tonight(now: Moment, s: Settings, done: Done) {
  const day = currentDay(now, s);
  const waiting: { kind: Exclude<Kind, "day">; period: string }[] = [];
  for (const kind of LONG) {
    // the latest period of this kind that has opened
    let period = periodOf(kind, now.date, s);
    if (before(now, opensAt(kind, period, s))) period = periodOf(kind, addDays(firstDay(kind, period), -1), s);
    if (foldedInto(kind, period, s)) continue;
    if (stateOf(kind, period, now, s, done(kind, period)) === "open") waiting.push({ kind, period });
  }
  return { day, dayState: stateOf("day", day, now, s, done("day", day)), waiting };
}

// The next opening of each kind, soonest first.
export function comingUp(now: Moment, s: Settings) {
  return (["day", ...LONG] as Kind[])
    .map((kind) => {
      let period = periodOf(kind, now.date, s);
      while (!before(now, opensAt(kind, period, s)) || (kind !== "day" && foldedInto(kind, period, s))) period = nextPeriod(kind, period, s);
      return { kind, period, opens: opensAt(kind, period, s) };
    })
    .sort((a, b) => minutesUntil(now, a.opens) - minutesUntil(now, b.opens));
}

/* ---- reminders ---- */

// Set on the phone every time the app opens or a review is finished, replacing the last set.
// If someone stops opening the app the nights thin out by themselves, then stop.
export const NIGHTS = [0, 1, 2, 3, 4, 5, 6, 9, 13, 20, 27]; // counted from the next one due
export function reminders(now: Moment, s: Settings, done: Done, max = 60) {
  const out: { at: Moment; kind: Kind; period: string }[] = [];
  const when = (date: DateKey): Moment => (s.remindAt >= s.opens ? { date, minutes: s.remindAt } : { date: addDays(date, 1), minutes: s.remindAt }); // for people whose evening ends after midnight
  let start = currentDay(now, s);
  if (!before(now, when(start))) start = addDays(start, 1);
  for (let i = 0; i <= 100 && out.length < max; i++) {
    const date = addDays(start, i), at = when(date);
    const long = longOn(date, s);
    const due = long && !done(long.kind, long.period) ? long : null;
    if (due && due.kind !== "week") out.push({ at, ...due }); // the big ones are rare, so they always get one
    else if (!NIGHTS.includes(i)) continue;
    else if (due) out.push({ at, ...due });
    else if (!done("day", date)) out.push({ at, kind: "day", period: date });
  }
  return out;
}
