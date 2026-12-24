// factors.ts
// The things patterns() looks at, built from this person's own list. Few enough to be worth testing.
import type { Book, Day } from "./types";
import { PATTERN, type Factor } from "./stats";
import { said } from "./digest";

export const MOST = 16; // every extra one raises the bar for all the others

export function factorsFor(book: Book, days: Day[]): Factor[] {
  const often = (on: (d: Day) => boolean) => { const n = days.filter(on).length; return n >= PATTERN.each && days.length - n >= PATTERN.each ? Math.min(n, days.length - n) : 0; };
  const out: { f: Factor; weight: number }[] = [];
  const add = (f: Factor, weight: number) => { if (weight > 0) out.push({ f, weight }); };

  for (const m of book.marks) add({ id: `mark-${m.id}`, name: m.name, on: (d) => (d.date < m.since || (m.until && d.date > m.until) ? null : (d.marks[m.id] ?? 0) > 0) }, often((d) => (d.marks[m.id] ?? 0) > 0) * 2);
  for (const t of book.things) add({ id: `thing-${t.id}`, name: t.name, on: (d) => ((t.start && d.date < t.start) || (t.end && d.date > t.end) ? null : d.things.includes(t.id)) }, often((d) => d.things.includes(t.id)));
  for (const p of book.people) add({ id: `person-${p.id}`, name: `A day with ${said(p.name)}`, on: (d) => d.people.includes(p.id) }, often((d) => d.people.includes(p.id)));

  // Sleep, split at the person's own middle night, to the nearest half hour. No outside idea of "enough".
  const slept = days.flatMap((d) => (d.sleep === null ? [] : [d.sleep])).sort((a, b) => a - b);
  if (slept.length >= PATTERN.evenings) {
    const cut = Math.round(slept[Math.floor(slept.length / 2)] * 2) / 2;
    add({ id: "sleep", name: `Slept ${String(cut).replace(".5", "½")} hours or more`, on: (d) => (d.sleep === null ? null : d.sleep >= cut) }, 1e6);
  }
  add({ id: "three", name: "Did everything planned", on: (d) => (d.three.length ? d.three.every((t) => t.state === "done") : null) }, 1e5);
  return out.sort((a, b) => b.weight - a.weight).slice(0, MOST).map((x) => x.f);
}
