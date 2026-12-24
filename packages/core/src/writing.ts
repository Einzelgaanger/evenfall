// writing.ts
// What gets sent to Claude for a week, a month or a quarter, as plain text. Only that stretch, and only when someone presses the button.
import type { Book, DateKey, Kind } from "./types";
import { AREAS } from "./content";
import { addDays, firstDay, lastDay, periodOf, weekday } from "./schedule";
import { digest, hours } from "./digest";
import { goalLine } from "./goals";
import { signed } from "./stats";

const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const STATE = { done: "done", partly: "partly done", no: "not done", moved: "moved to the next day" };

function dayLines(book: Book, from: DateKey, to: DateKey, brief: boolean) {
  const thing = (id: string) => book.things.find((t) => t.id === id)?.name ?? "something", who = (id: string) => book.people.find((p) => p.id === id)?.name ?? "someone";
  return book.days.filter((d) => d.closed && d.date >= from && d.date <= to && (!brief || d.line || d.asked?.answer)).map((d) => {
    const bits = [`Felt ${d.feel === null ? "not said" : signed(d.feel, 0)}`];
    if (!brief && d.sleep !== null) bits.push(`slept ${hours(d.sleep)}`);
    if (d.things.length) bits.push(`went to: ${d.things.map(thing).join(", ")}`);
    if (d.people.length) bits.push(`with: ${d.people.map(who).join(", ")}`);
    if (!brief && d.three.some((t) => t.state)) bits.push(`planned: ${d.three.filter((t) => t.state).map((t) => `${t.text} (${STATE[t.state!]}${(t.moves ?? 0) > 1 ? `, after moving ${t.moves} times` : ""})`).join("; ")}`);
    return `- ${DAY[weekday(d.date)]} ${d.date}. ${bits.join(". ")}.${d.line ? ` They wrote: ${d.line}` : ""}${d.asked?.answer ? ` Also: ${d.asked.answer}` : ""}`;
  });
}
const goalsFor = (book: Book, kind: Exclude<Kind, "day">, period: string, today: DateKey) => {
  const gs = book.goals.filter((g) => g.kind === kind && g.period === period);
  return gs.length ? [`Goals for this ${kind}:`, ...gs.map((g) => `- ${g.text}: ${goalLine(g, today)}`)] : [];
};
const said = (pairs: [string, string][]) => pairs.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`);

// Asking for a reading of two evenings gets you a horoscope.
const ENOUGH = { week: 3, month: 8, quarter: 15 };
export const enoughToRead = (book: Book, kind: "week" | "month" | "quarter", period: string) =>
  book.days.filter((d) => d.closed && d.date >= firstDay(kind, period) && d.date <= lastDay(kind, period)).length >= ENOUGH[kind];

export function writingFor(book: Book, kind: "week" | "month" | "quarter", period: string, today: DateKey): string {
  const from = firstDay(kind, period), to = lastDay(kind, period), out: string[] = [`## The ${kind}, ${from} to ${to}`];
  const weeks = book.weeks.filter((w) => w.period >= from && addDays(w.period, -6) <= to);
  const weekSaid = (w: (typeof weeks)[number]) => said([["Noticed", w.see], ["In the way", w.block], ["If it happens again", w.then], ["Gave", w.gave], ["Took", w.took]]);

  if (kind === "week") {
    out.push(...dayLines(book, from, to, false), ...weeks.flatMap(weekSaid));
  } else if (kind === "month") {
    out.push(...dayLines(book, from, to, false));
    for (const w of weeks) { const s = weekSaid(w); if (s.length) out.push(`### End of the week to ${w.period}`, ...s); }
    const m = book.months.find((x) => x.period === period);
    if (m) out.push("### Parts of life, out of 10", ...Object.entries(m.areas).filter(([, a]) => a.got !== null).map(([k, a]) => `- ${AREAS[k] ?? k}: matters ${a.matters ?? "?"}, got ${a.got}`), ...said([["Keep", m.keep], ["Stop", m.stop], ["Start", m.start]]));
  } else {
    for (const m of book.months.filter((x) => periodOf("quarter", `${x.period}-01`, book.settings) === period)) {
      const d = digest(book, firstDay("month", m.period), lastDay("month", m.period), today), star = m.star && book.days.find((x) => x.date === m.star)?.line;
      out.push(`### ${m.period}${m.name ? `, which they named “${m.name}”` : ""}`, `Felt ${d.feel === null ? "not said" : signed(d.feel)} on average. Most days went to: ${d.things.slice(0, 4).map((t) => `${t.name} (${t.days})`).join(", ") || "nothing named"}.`, ...(star ? [`The line they kept: ${star}`] : []), ...said([["Keep", m.keep], ["Stop", m.stop], ["Start", m.start]]));
    }
    for (const w of weeks) { const s = weekSaid(w); if (s.length) out.push(`### End of the week to ${w.period}`, ...s); }
    out.push("### Lines from the days", ...dayLines(book, from, to, true));
    const q = book.quarters.find((x) => x.period === period);
    if (q) out.push(...said([["A decision they took apart", q.replay.title], ["Expected", q.replay.expected], ["Happened", q.replay.happened], ["Knew and guessed", q.replay.knew], ["Made the difference", q.replay.difference], ["Next time", q.replay.next], ["What moved", q.moved], ["What got the time instead", q.instead], ["Dropping", q.drop]]));
    const calls = book.forecasts.filter((f) => f.due >= from && f.due <= to);
    if (calls.length) out.push("### What they said would happen", ...calls.map((f) => `- ${f.chance}% that: ${f.text}. ${f.outcome === "yes" ? "It did" : f.outcome === "no" ? "It didn’t" : "Not settled"}.`));
  }
  out.push(...goalsFor(book, kind, period, today));
  const rec = kind === "week" ? book.weeks.find((w) => w.period === period) : kind === "month" ? book.months.find((m) => m.period === period) : book.quarters.find((q) => q.period === period);
  if (rec?.checks?.length) out.push("### Goals, as they stood when this review closed", ...rec.checks.map((c) => `- ${c.text}: ${c.value} of ${c.target}, ${c.pace}${c.mark ? `, ${c.mark}` : ""}. ${c.done} of ${c.chosen} daily things went into it.`));
  return out.join("\n");
}
