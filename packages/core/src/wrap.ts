// wrap.ts
// The end-of-year Wrap: up to thirteen cards, each made only when there's enough behind it.
// "safe" cards hold none of the person's own words, so they can go on a picture to share.
import type { Book, DateKey } from "./types";
import { addDays, daysBetween } from "./schedule";
import { byWeekday, evenings, feels, mean, patterns } from "./stats";
import { digest, hours, percent, said, Said, type Count } from "./digest";
import { progress } from "./goals";
import { brier } from "./milestones";
import { factorsFor } from "./factors";

export type Card = { id: string; safe: boolean; title: string; text: string; data: unknown };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const count = (n: number, one: string, many = one + "s") => `${words[n] ?? n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
const daysIn = (y: number) => daysBetween(`${y}-01-01`, `${y}-12-31`) + 1;

export function wrap(book: Book, year: number, today: DateKey, title: string): Card[] {
  const from = `${year}-01-01`, to = `${year}-12-31`;
  const d = digest(book, from, to, today);
  const days = d.days.filter((x) => x.closed);
  const cards: Card[] = [];
  const add = (id: string, safe: boolean, title: string, text: string, data: unknown) => cards.push({ id, safe, title, text, data });
  if (days.length < 20) return [{ id: "short", safe: true, title: `${count(days.length, "evening")} in ${year}`, text: "Not enough for a Wrap yet. Next year’s will be fuller.", data: { days } }];

  /* 1. evenings */
  const e = evenings(days, d.to, book.settings.weekEnds), out = daysBetween(days[0].date > from ? days[0].date : from, d.to) + 1;
  add("evenings", true, `${days.length === 1 ? "evening" : "evenings"} closed`, `Out of ${out}. ${d.lines.length ? `You wrote a line on ${d.lines.length} of them.` : ""} ${e.best > 2 ? `Your longest run was ${e.best} weeks kept in a row.` : ""}`.trim(), { big: days.length });

  /* 2. the sky: one ray a day */
  const by = new Map(days.map((x) => [x.date, x.feel]));
  add("sky", true, "This is how it felt", "One ray for each day, January on the left. Out is a better day, in is a harder one.", { rays: Array.from({ length: daysIn(year) }, (_, i) => by.get(addDays(from, i)) ?? null) });

  /* 3. months */
  const months = MONTHS.map((name, i) => { const f = feels(days.filter((x) => +x.date.slice(5, 7) === i + 1)); return { name, n: f.length, feel: f.length >= 8 ? mean(f) : null }; });
  const rated = months.filter((m) => m.feel !== null).sort((a, b) => b.feel! - a.feel!);
  if (rated.length >= 4) add("months", true, `${rated[0].name} was the best of it`, `${rated[rated.length - 1].name} was the hardest.`, { months });

  /* 4. weekdays */
  const wd = byWeekday(days), wr = wd.filter((x) => x.value !== null).sort((a, b) => b.value! - a.value!);
  if (wr.length === 7 && wr[0].value! - wr[6].value! >= 0.25) add("weekdays", true, `${DAYS[wr[0].weekday]} suited you`, `${DAYS[wr[6].weekday]} didn’t.`, { weekdays: wd });

  /* 5 and 6. people, and what got the days. The picture shows how many; the words say how they felt */
  const felt = (xs: Count[]) => xs.filter((x) => x.days >= 8 && x.feel !== null).sort((a, b) => b.feel! - a.feel!);
  const people = d.people.filter((p) => p.days >= 3).slice(0, 6), pf = felt(people);
  if (people.length >= 2) add("people", false, `${Said(people[0].name)} ${/s$/.test(people[0].name) && /^(The|My|Our) /.test(people[0].name) ? "were" : "was"} there most`, pf.length > 1 ? `The best days had ${said(pf[0].name)} in them.` : "", { people });
  const things = d.things.slice(0, 7), tf = felt(things);
  if (things.length >= 3) add("things", false, `${Said(things[0].name)} got the most days`, tf.length > 1 ? `Felt best: ${said(tf[0].name)}. Felt hardest: ${said(tf[tf.length - 1].name)}.` : "", { things });

  /* 7. opened and finished */
  const began = book.things.filter((t) => t.start && t.start >= from && t.start <= to), over = began.filter((t) => t.state === "finished");
  const stopped = book.things.filter((t) => t.state === "stopped" && t.end && t.end >= from && t.end <= to);
  if (began.length) add("opened", true, `${count(began.length, "thing")} begun, ${over.length ? words[over.length]?.toLowerCase() ?? over.length : "none"} finished`, stopped.length ? `${count(stopped.length, "thing")} let go on purpose.` : "", { things: book.things });

  /* 8. goals and the daily three */
  const goals = book.goals.filter((g) => g.period.slice(0, 4) === String(year)), hit = goals.filter((g) => progress(g, d.to).pace === "done");
  if (goals.length >= 3) add("goals", false, hit.length === 1 ? "goal done" : "goals done", `Out of ${goals.length} you set. And ${d.three.done.toLocaleString("en-GB")} of the ${d.three.set.toLocaleString("en-GB")} things you planned for a day.`, { big: hit.length, year: goals.filter((g) => g.kind === "year").map((g) => ({ text: g.text, ...progress(g, d.to) })) });

  /* 9. marks */
  const marks = d.marks.filter((m) => m.count > 0).sort((a, b) => b.count - a.count);
  if (marks.length) add("marks", false, "What you kept doing", "", { marks });

  /* 10. sleep and numbers */
  const watches = book.watches.map((w) => { const l = w.log.filter((x) => x.date >= from && x.date <= to); return { ...w, log: l, first: l[0]?.value ?? null, last: l[l.length - 1]?.value ?? null }; }).filter((w) => w.log.length >= 2);
  if (watches.length || d.sleep !== null) add("numbers", false, "In numbers", "", { sleep: d.sleep === null ? null : hours(d.sleep), watches });

  /* 11. what went with the good days */
  const found = patterns(days, factorsFor(book, days)).slice(0, 3);
  if (found.length) add("pattern", false, found[0].gap > 0 ? "Your better days had something in common" : "Your harder days had something in common", "This is what went together. It can’t say what caused what.", { patterns: found });

  /* 12. the lines: starred by the week, then by the month */
  const picks = book.months.filter((m) => m.period.startsWith(String(year)) && m.star).map((m) => ({ month: m.period, name: m.name, day: days.find((x) => x.date === m.star) })).filter((m) => m.day?.line);
  if (picks.length >= 3) add("lines", false, "The day of the year", "One line from each month. Which day was it?", { picks });

  /* 13. forecasts */
  const calls = book.forecasts.filter((f) => f.outcome !== null && f.due >= from && f.due <= to), b = brier(calls);
  if (calls.length >= 3 && b !== null) add("forecasts", false, `${calls.filter((f) => f.outcome === "yes").length} of ${calls.length} came true`, `Your score is ${b.toFixed(2)}. Zero is perfect, and saying 50% to everything scores 0.25.`, { calls, brier: b });

  /* the last one is always there */
  add("title", false, title || `${year}`, "", { year, evenings: days.length, three: percent(d.three.rate), best: rated[0]?.name ?? null });
  return cards;
}
