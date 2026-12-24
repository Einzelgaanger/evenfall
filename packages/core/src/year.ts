// year.ts
// What the year's evenings already know, put into the yearly review before it opens.
// Keys are the ones in the yearly form. Everything here can be changed by the person, and the first question stays empty on purpose.
import type { Book, DateKey, GoalCheck } from "./types";
import { firstDay, lastDay } from "./schedule";
import { feels, mean } from "./stats";
import { digest, hours, percent } from "./digest";
import { checksFor, progress } from "./goals";

const M = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];
type Value = string | number;

export function yearStart(book: Book, year: number) {
  const y = String(year), from = `${y}-01-01`, to = `${y}-12-31`;
  const answers: Record<string, Value> = {};
  const set = (k: string, v: Value | null | undefined) => { if (v !== null && v !== undefined && v !== "") answers[k] = v; };
  const line = (d: string | null) => (d ? book.days.find((x) => x.date === d)?.line ?? "" : "");

  /* Gather: each month's kept line, how it felt, and the numbers */
  for (const m of M) {
    const month = book.months.find((x) => x.period === `${y}-${m}`), days = book.days.filter((d) => d.date.startsWith(`${y}-${m}`)), felt = mean(feels(days));
    set(`gather.month.${m}.text`, line(month?.star ?? null) || month?.name);
    if (felt !== null && feels(days).length >= 8) set(`gather.month.${m}.feel`, Math.max(-2, Math.min(2, Math.round(felt * 1.4)))); // averages bunch near the middle, so stretch them a little
  }
  const numbers = book.watches.map((w) => { const l = w.log.filter((e) => e.date >= from && e.date <= to); return { name: w.name, start: l[0]?.value ?? null, now: l[l.length - 1]?.value ?? null }; });

  /* Ledger: things and areas. Hours stay empty: nobody logged those */
  const things = book.things.filter((t) => (!t.start || t.start <= to) && (!t.end || t.end >= from)).map((t) => ({
    name: t.name, start: !t.start ? null : t.start < from ? "before" : t.start.slice(5, 7), end: t.end ? t.end.slice(5, 7) : null, state: t.state,
    feel: (() => { const v = mean(feels(book.days.filter((d) => d.date >= from && d.date <= to && d.things.includes(t.id)))); return v === null ? null : Math.max(-2, Math.min(2, Math.round(v * 1.4))); })(),
  }));
  const months = book.months.filter((m) => m.period.startsWith(y));
  for (const id of new Set(months.flatMap((m) => Object.keys(m.areas)))) {
    const matters = months.map((m) => m.areas[id]?.matters).filter((v): v is number => typeof v === "number"), got = months.map((m) => m.areas[id]?.got).filter((v): v is number => typeof v === "number");
    set(`ledger.area.${id}.matters`, matters[matters.length - 1]);
    if (got.length) set(`ledger.area.${id}.got`, Math.round(mean(got)!));
  }

  /* Replays, Under the year, Mirror: something to choose from instead of a blank box */
  const d = digest(book, from, to, to);
  return {
    answers, numbers, things,
    replays: book.quarters.filter((q) => q.period.startsWith(y) && q.replay.title).map((q) => q.replay),
    wins: book.goals.filter((g) => g.period.startsWith(y) && g.kind !== "week" && progress(g, to).pace === "done").map((g) => g.text),
    people: d.people.map((p) => ({ name: p.name, days: p.days, want: book.people.find((x) => x.id === p.id)?.want ?? null })),
    forecasts: book.forecasts.filter((f) => f.due >= from && f.due <= to),
    pack: yearPack(book, year, to),
  };
}

// Everything the evenings kept, gathered for a year report. Closed reviews hold a snapshot of each goal.
export function yearPack(book: Book, year: number, today: DateKey) {
  const y = String(year), from = `${y}-01-01`, to = `${y}-12-31`;
  const until = today < to ? today : to;
  const d = digest(book, from, until, today);
  const inYear = (period: string) => period.startsWith(y) || (period.length === 10 && firstDay("week", period) <= to && lastDay("week", period) >= from);
  const stored = [
    ...book.weeks.filter((w) => inYear(w.period)).flatMap((w) => w.checks ?? []),
    ...book.months.filter((m) => m.period.startsWith(y)).flatMap((m) => m.checks ?? []),
    ...book.quarters.filter((q) => q.period.startsWith(y)).flatMap((q) => q.checks ?? []),
  ];
  const goals = book.goals.filter((g) => inYear(g.period));
  const checks: GoalCheck[] = stored.length ? stored : checksFor(goals, book.goals, book.days, until, {});
  const hit = checks.filter((c) => c.pace === "done" || c.mark === "done").length;
  return {
    year,
    evenings: d.evenings,
    possible: d.possible,
    feel: d.feel,
    sleep: d.sleep === null ? null : hours(d.sleep),
    three: { set: d.three.set, done: d.three.done, rate: percent(d.three.rate) },
    lines: d.lines.length,
    weeks: book.weeks.filter((w) => inYear(w.period)).map((w) => ({ period: w.period, see: w.see, star: w.star, checks: w.checks ?? [] })),
    months: book.months.filter((m) => m.period.startsWith(y)).map((m) => ({ period: m.period, name: m.name, keep: m.keep, stop: m.stop, start: m.start, checks: m.checks ?? [] })),
    quarters: book.quarters.filter((q) => q.period.startsWith(y)).map((q) => ({ period: q.period, title: q.replay.title, moved: q.moved, checks: q.checks ?? [] })),
    goals: goals.map((g) => ({ text: g.text, kind: g.kind, period: g.period, ...progress(g, until) })),
    checks,
    done: hit,
    set: checks.length,
    forecasts: book.forecasts.filter((f) => f.due >= from && f.due <= to),
    watches: book.watches.map((w) => ({ name: w.name, unit: w.unit, log: w.log.filter((x) => x.date >= from && x.date <= until) })),
    things: book.things,
    people: d.people,
    marks: d.marks,
  };
}
