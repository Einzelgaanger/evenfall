// milestones.ts
// Things worth marking. They only ever get added: nothing here can be lost by missing an evening.
import type { Book, DateKey, Forecast } from "./types";
import { addDays, daysBetween, lastDay, periodOf } from "./schedule";
import { markWeeks } from "./stats";
import { progress } from "./goals";

export type Milestone = { id: string; group: "Evenings" | "Reviews" | "Goals" | "Marks" | "Nerve"; name: string; how: string; at: DateKey | null; now: number; of: number };

const nth = (dates: DateKey[], n: number) => (dates.length >= n ? dates[n - 1] : null);
const settled = (f: Forecast[]) => f.filter((x) => x.outcome !== null);
export const brier = (f: Forecast[]) => { const s = settled(f); return s.length ? s.reduce((n, x) => n + (x.chance / 100 - (x.outcome === "yes" ? 1 : 0)) ** 2, 0) / s.length : null; };

export function milestones(book: Book, today: DateKey): Milestone[] {
  const days = book.days.filter((d) => d.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1));
  const dates = days.filter((d) => d.closed).map((d) => d.date);
  const out: Milestone[] = [];
  const steps = (group: Milestone["group"], ids: string, list: [number, string, string][], reached: DateKey[]) =>
    list.forEach(([n, name, how]) => out.push({ id: `${ids}-${n}`, group, name, how, at: nth(reached, n), now: Math.min(n, reached.length), of: n }));

  /* evenings */
  steps("Evenings", "ev", [[1, "First evening", "Close one evening"], [7, "Seven evenings", "Close seven, in a row or not"], [30, "Thirty evenings", "Close thirty"], [100, "A hundred evenings", "Close a hundred"], [200, "Two hundred evenings", "Close two hundred"], [300, "Three hundred evenings", "Close three hundred"]], dates);
  const backs = dates.filter((d, i) => i > 0 && daysBetween(dates[i - 1], d) > 5);
  out.push({ id: "back", group: "Evenings", name: "Came back", how: "Close an evening after five or more away", at: backs[0] ?? null, now: backs.length ? 1 : 0, of: 1 });

  /* reviews */
  const on = (xs: { on: DateKey }[]) => xs.map((x) => x.on).filter((d) => d <= today).sort();
  steps("Reviews", "wk", [[1, "First week closed", "Close one week"], [12, "Twelve weeks", "Close twelve weeks"], [26, "Half a year of weeks", "Close twenty-six weeks"], [50, "Fifty weeks", "Close fifty weeks"]], on(book.weeks));
  steps("Reviews", "mo", [[1, "First month closed", "Close one month"], [6, "Six months", "Close six months"]], on(book.months));
  steps("Reviews", "qu", [[1, "First quarter closed", "Close one quarter"], [3, "Three quarters", "Close three quarters"]], on(book.quarters));

  /* goals */
  const finished = book.goals.flatMap((g) => { // the day each goal was first reached
    const hit = g.log.map((e) => e.date).sort().find((d) => d <= today && progress(g, d).pace === "done");
    return hit ? [{ g, at: hit }] : [];
  }).sort((a, b) => (a.at < b.at ? -1 : 1));
  const reach = (k: string[]) => finished.filter((f) => k.includes(f.g.kind)).map((f) => f.at);
  steps("Goals", "gl", [[1, "First goal done", "Finish any goal"], [10, "Ten goals", "Finish ten"], [25, "Twenty-five goals", "Finish twenty-five"], [50, "Fifty goals", "Finish fifty"]], finished.map((f) => f.at));
  steps("Goals", "gq", [[1, "A quarter’s goal", "Finish a goal set for a whole quarter"]], reach(["quarter"]));
  steps("Goals", "gy", [[1, "A year’s goal", "Finish a goal set for the whole year"]], reach(["year"]));
  const full = days.filter((d) => d.three.length === 3 && d.three.every((t) => t.state === "done")).map((d) => d.date);
  steps("Goals", "th", [[1, "Three of three", "Do all three things in a day"], [50, "Three of three, fifty times", "Do all three on fifty days"]], full);

  /* marks: weeks in a row on target, best over all marks */
  const weekEnd = periodOf("week", today, book.settings);
  const lastFull = weekEnd <= today ? weekEnd : addDays(weekEnd, -7);
  const runs = book.marks.map((m) => {
    const weeks = Math.max(0, Math.ceil((daysBetween(m.since, lastFull) + 1) / 7));
    let now = 0, best = 0; const at: Record<number, DateKey> = {};
    for (const w of markWeeks(m, days, lastFull, weeks)) { now = w.met ? now + 1 : 0; if (now > best) { best = now; at[best] = w.end; } }
    return { m, best, at };
  }).sort((a, b) => b.best - a.best);
  for (const [n, name] of [[4, "Four weeks running"], [12, "Twelve weeks running"], [26, "Half a year running"]] as const) {
    const first = runs.filter((r) => r.at[n]).sort((a, b) => (a.at[n] < b.at[n] ? -1 : 1))[0];
    out.push({ id: `mk-${n}`, group: "Marks", name: first ? `${first.m.name}: ${name.toLowerCase()}` : name, how: `Meet a mark’s weekly number ${n} weeks in a row`, at: first?.at[n] ?? null, now: Math.min(n, runs[0]?.best ?? 0), of: n });
  }

  /* nerve: the ones other apps don't count */
  const let1 = [...book.goals.filter((g) => g.dropped).map((g) => { const l = lastDay(g.kind, g.period); return g.log.length ? g.log[g.log.length - 1].date : l; }), ...book.things.filter((t) => t.state === "stopped" && t.end).map((t) => t.end!)].filter((d) => d <= today).sort();
  steps("Nerve", "let", [[1, "Let something go", "End a thing or a goal on purpose"]], let1);
  const calls = settled(book.forecasts).map((f) => f.due).filter((d) => d <= today).sort();
  steps("Nerve", "fc", [[1, "Called it, or didn’t", "Settle your first forecast"], [5, "Five forecasts settled", "Enough to see if you lean hopeful"]], calls);
  const replays = book.quarters.filter((q) => q.replay.title && q.on <= today).map((q) => q.on).sort();
  steps("Nerve", "rp", [[1, "First replay", "Take one decision apart in a quarterly review"]], replays);
  return out;
}

// New since a date, for the closing screen. Usually none.
export const reachedOn = (list: Milestone[], date: DateKey) => list.filter((m) => m.at === date);
// The nearest ones still to come, by how far along they are.
export const nextUp = (list: Milestone[], n = 3) => list.filter((m) => !m.at).sort((a, b) => b.now / b.of - a.now / a.of || a.of - b.of).slice(0, n);
