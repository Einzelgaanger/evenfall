// digest.ts
// One stretch of days, summed up. The week reads from it, then the month, the quarter, the year and the Wrap.
import type { Book, DateKey, Day, Goal, Kind, Settings } from "./types";
import { addDays, daysBetween, firstDay, lastDay, nextPeriod, periodOf } from "./schedule";
import { between, feels, mean, signed, sleeps } from "./stats";
import { progress, threeRate } from "./goals";

export type Count = { id: string; name: string; days: number; feel: number | null };

function tally(days: Day[], pick: (d: Day) => string[], name: (id: string) => string): Count[] {
  const ids = [...new Set(days.flatMap(pick))];
  return ids
    .map((id) => { const on = days.filter((d) => pick(d).includes(id)); return { id, name: name(id), days: on.length, feel: mean(feels(on)) }; })
    .sort((a, b) => b.days - a.days || (a.name < b.name ? -1 : 1));
}

export function digest(book: Book, from: DateKey, to: DateKey, today: DateKey) {
  const last = to < today ? to : today;
  const days = between(book.days, from, last).sort((a, b) => (a.date < b.date ? -1 : 1));
  const open = last === today && !days.some((d) => d.date === today && d.closed); // tonight isn't missed yet
  const possible = Math.max(0, daysBetween(from, last) + (open ? 0 : 1));
  const tasks = days.flatMap((d) => d.three).filter((t) => t.state !== null);
  const rated = days.filter((d) => d.feel !== null);
  // Best and hardest: when days tie, prefer the one they wrote about.
  const edge = (sign: 1 | -1) => [...rated].sort((a, b) => sign * (b.feel! - a.feel!) || +!!b.line - +!!a.line || (a.date < b.date ? -1 : 1))[0] ?? null;
  return {
    from, to: last, days, possible,
    evenings: days.filter((d) => d.closed).length,
    feel: mean(feels(days)),
    spread: ([-2, -1, 0, 1, 2] as const).map((f) => rated.filter((d) => d.feel === f).length),
    sleep: mean(sleeps(days)),
    three: { rate: threeRate(days), done: tasks.filter((t) => t.state === "done").length, set: tasks.length },
    marks: book.marks.filter((m) => m.since <= last && (!m.until || m.until >= from)).map((m) => {
      const start = m.since > from ? m.since : from;
      return { id: m.id, name: m.name, count: days.filter((d) => (d.marks[m.id] ?? 0) > 0).length, aim: Math.round((m.perWeek * (daysBetween(start, last) + 1)) / 7) };
    }),
    things: tally(days, (d) => d.things, (id) => book.things.find((t) => t.id === id)?.name ?? id),
    people: tally(days, (d) => d.people, (id) => book.people.find((p) => p.id === id)?.name ?? id),
    lines: days.filter((d) => d.line).map((d) => ({ date: d.date, line: d.line, feel: d.feel, starred: !!d.starred })),
    best: edge(1), hardest: edge(-1),
  };
}
export type Digest = ReturnType<typeof digest>;

// A period so far, and the same number of days of the one before, so day 8 is compared with day 8.
export function digestOf(book: Book, kind: Exclude<Kind, "day">, period: string, today: DateKey) {
  const from = firstDay(kind, period), to = lastDay(kind, period);
  const now = digest(book, from, to, today);
  const before = periodOf(kind, addDays(from, -1), book.settings);
  const bFrom = firstDay(kind, before), bTo = lastDay(kind, before);
  const same = today < to ? addDays(bFrom, daysBetween(from, today)) : bTo;
  const prev = digest(book, bFrom, same < bTo ? same : bTo, today);
  return { now, prev: prev.evenings ? prev : null, before };
}

// What a locked review has gathered so far.
export function gathered(book: Book, kind: Exclude<Kind, "day">, period: string, today: DateKey) {
  const from = firstDay(kind, period), to = lastDay(kind, period);
  const d = digest(book, from, to, today);
  const inside = (on: DateKey) => on >= from && on <= addDays(to, 6);
  return {
    evenings: d.evenings, of: daysBetween(from, to) + 1, lines: d.lines.length,
    weeks: kind === "week" ? 0 : book.weeks.filter((w) => w.period >= from && w.period <= to).length,
    months: kind === "quarter" || kind === "year" ? book.months.filter((m) => inside(lastDay("month", m.period))).length : 0,
  };
}

// Which reviews are finished. Anything that ended before they joined counts as finished, so nobody starts out behind.
// years: the years whose review they've closed. joined: the day they started.
export function doneIn(book: Book, years: string[], joined: DateKey) {
  const closed = new Set([
    ...book.days.filter((d) => d.closed).map((d) => `day ${d.date}`), ...book.weeks.map((w) => `week ${w.period}`),
    ...book.months.map((m) => `month ${m.period}`), ...book.quarters.map((q) => `quarter ${q.period}`), ...years.map((y) => `year ${y}`),
  ]);
  return (kind: Kind, period: string) => lastDay(kind, period) < joined || closed.has(`${kind} ${period}`);
}

/* ---- the sentence at the top of Progress ---- */

const SPAN: Record<Exclude<Kind, "day">, string> = { week: "week", month: "month", quarter: "quarter", year: "year" };
export function headline(now: Digest, prev: Digest | null, kind: Exclude<Kind, "day">, goals: Goal[], today: DateKey) {
  if (now.evenings < 2) return `Nothing to show yet. It starts to fill in after a couple of evenings.`;
  const out: string[] = [];
  if (now.feel !== null && prev?.feel != null && prev.evenings >= 3) {
    const d = now.feel - prev.feel;
    out.push(Math.abs(d) < 0.15 ? `Much like last ${SPAN[kind]}.` : d > 0 ? `A better ${SPAN[kind]} than the last one.` : `A harder ${SPAN[kind]} than the last one.`);
  }
  const live = goals.filter((g) => !g.dropped).map((g) => progress(g, today).pace);
  const done = live.filter((p) => p === "done").length, behind = live.filter((p) => p === "behind").length;
  if (live.length) out.push(done === live.length ? `All ${live.length} goals done.` : `${done ? `${done} of ${live.length} goals done` : `${live.length} goal${live.length === 1 ? "" : "s"} under way`}${behind ? `, ${behind} behind` : ""}.`);
  if (!out.length) out.push(`${now.evenings} of ${now.possible} evenings closed.`);
  return out.join(" ");
}

// Names the way the app would say them: "My sister" becomes "your sister", "The runners" becomes "the runners".
export const said = (name: string) => name.replace(/^My /, "your ").replace(/^(Our|The|An?) /, (m) => (m === "Our " ? "your " : m.toLowerCase()));
export const Said = (name: string) => { const s = said(name); return s.charAt(0).toUpperCase() + s.slice(1); };
export const hours = (h: number | null) => {
  if (h === null) return "–";
  const m = Math.round(h * 60);
  return m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`;
};
export const percent = (x: number | null) => (x === null ? "–" : `${Math.round(x * 100)}%`);
export const feelWord = (f: number) => (f <= -1.5 ? "Drained" : f <= -0.5 ? "Low" : f < 0.5 ? "Level" : f < 1.5 ? "Good" : "Alive");
export { signed };

// Which periods of a kind have something in them, newest last. For the arrows beside the range.
export function periodsWithDays(days: Day[], kind: Exclude<Kind, "day">, s: Settings, today: DateKey) {
  if (!days.length) return [periodOf(kind, today, s)];
  const out: string[] = [], end = periodOf(kind, today, s);
  for (let p = periodOf(kind, days.reduce((a, d) => (d.date < a ? d.date : a), today), s); ; p = nextPeriod(kind, p, s)) { out.push(p); if (p >= end) break; }
  return out;
}
