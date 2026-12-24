// stats.ts
// What the evenings add up to. Everything here runs on the person's own device, on their own data.
import type { DateKey, Day, Feel, Mark, Settings } from "./types";
import { addDays, daysBetween, periodOf, toNum, weekday } from "./schedule";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : null);
export const between = (days: Day[], from: DateKey, to: DateKey) => days.filter((d) => d.date >= from && d.date <= to);
export const feels = (days: Day[]) => days.flatMap((d) => (d.feel === null ? [] : [d.feel as number]));
export const sleeps = (days: Day[]) => days.flatMap((d) => (d.sleep === null ? [] : [d.sleep]));

/* ---- how it felt ---- */

// One value for each date: the average of that day and the six before it. Null until 3 of the 7 are filled in.
export function rolling(days: Day[], from: DateKey, to: DateKey, width = 7) {
  const by = new Map(days.map((d) => [d.date, d.feel]));
  return Array.from({ length: daysBetween(from, to) + 1 }, (_, i) => {
    const date = addDays(from, i), seen: number[] = [];
    for (let k = 0; k < width; k++) { const v = by.get(addDays(date, -k)); if (v !== null && v !== undefined) seen.push(v); }
    return { date, value: seen.length >= 3 ? mean(seen) : null };
  });
}
// Sunday to Saturday. A weekday needs 4 evenings before it gets an average.
export const byWeekday = (days: Day[]) =>
  Array.from({ length: 7 }, (_, w) => {
    const v = feels(days.filter((d) => weekday(d.date) === w));
    return { weekday: w, n: v.length, value: v.length >= 4 ? mean(v) : null };
  });

/* ---- evenings closed ---- */

// Aim for every evening, with two a week to spare. Five of seven keeps the week.
// There's no daily streak: one missed night shouldn't cost anyone a hundred good ones.
export const KEEP = 5;

export function evenings(days: Day[], today: DateKey, weekEnds: Settings["weekEnds"]) {
  const closed = new Set(days.filter((d) => d.closed && d.date <= today).map((d) => d.date));
  const s = { weekEnds } as Settings;
  const inWeek = (end: DateKey) => Array.from({ length: 7 }, (_, i) => addDays(end, i - 6)).filter((d) => closed.has(d)).length;
  const end = periodOf("week", today, s), now = inWeek(end);
  let missed = 0;
  for (let d = addDays(end, -6); d < today; d = addDays(d, 1)) if (!closed.has(d) && closed.size && [...closed].some((c) => c < d)) missed++;
  const first = [...closed].sort()[0] ?? today;
  let run = now >= KEEP ? 1 : 0, best = 0, count = 0;
  for (let e = addDays(end, -7), going = true; e >= first; e = addDays(e, -7)) {
    const kept = inWeek(e) >= KEEP;
    if (going && kept) run++; else going = false;
    count = kept ? count + 1 : 0;
    best = Math.max(best, count);
  }
  const last30 = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29)).filter((d) => closed.has(d)).length;
  return { total: closed.size, last30, week: { closed: now, spare: Math.max(0, 7 - KEEP - missed), kept: now >= KEEP }, run, best: Math.max(best, run) };
}

/* ---- marks ---- */

// Weeks end on the day the person's week ends. A week counts as met when the target is reached.
export function markWeeks(mark: Mark, days: Day[], lastWeekEnd: DateKey, weeks: number) {
  return Array.from({ length: weeks }, (_, i) => {
    const end = addDays(lastWeekEnd, -7 * (weeks - 1 - i)), start = addDays(end, -6);
    if (end < mark.since || (mark.until && start > mark.until)) return { end, count: null, met: false };
    const count = between(days, start, end).filter((d) => (d.marks[mark.id] ?? 0) > 0).length;
    return { end, count, met: count >= mark.perWeek };
  });
}
export function markSummary(mark: Mark, days: Day[], lastWeekEnd: DateKey, weeks = 12) {
  const w = markWeeks(mark, days, lastWeekEnd, weeks).filter((x) => x.count !== null);
  let run = 0;
  for (let i = w.length - 1; i >= 0 && w[i].met; i--) run++;
  let best = 0, now = 0;
  for (const x of w) best = Math.max(best, (now = x.met ? now + 1 : 0));
  return { weeks: w.length, met: w.filter((x) => x.met).length, run, best, total: days.filter((d) => (d.marks[mark.id] ?? 0) > 0).length };
}

/* ---- what goes with a good day ---- */

export type Factor = { id: string; name: string; on: (d: Day) => boolean | null }; // null means "not known that day"
export type Pattern = { id: string; name: string; withIt: number; without: number; nWith: number; nWithout: number; gap: number; p: number };

export const PATTERN = { evenings: 60, each: 12, gap: 0.4, falseShare: 0.1 } as const;

// Looks for things that go with better or worse days, and is hard to fool.
// 1. Take away what each weekday is usually like, so "runs" doesn't win just because runs happen on Sundays.
// 2. Compare the days with it to the days without it.
// 3. Slide the calendar of one past the other, many times. If a random slide does as well, it's chance.
//    Sliding keeps good weeks and bad weeks in one piece, which shuffling days would break.
// 4. Testing many things finds some by luck, so the bar rises with the number tested (Benjamini and Hochberg).
// It says what goes together. It can't say what causes what, and the page never says it does.
export function patterns(days: Day[], factors: Factor[]): Pattern[] {
  const rated = days.filter((d) => d.feel !== null).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (rated.length < PATTERN.evenings) return [];
  const usual = Array.from({ length: 7 }, (_, w) => mean(feels(rated.filter((d) => weekday(d.date) === w))) ?? 0);
  const first = toNum(rated[0].date), size = toNum(rated[rated.length - 1].date) - first + 1;
  const y = new Float64Array(size).fill(NaN);
  for (const d of rated) y[toNum(d.date) - first] = (d.feel as Feel) - usual[weekday(d.date)];

  const found: Pattern[] = [];
  let tested = 0;
  for (const f of factors) {
    const x = new Int8Array(size).fill(-1);
    for (const d of rated) { const v = f.on(d); if (v !== null) x[toNum(d.date) - first] = v ? 1 : 0; }
    const at = (shift: number) => {
      let a = 0, na = 0, b = 0, nb = 0;
      for (let i = 0; i < size; i++) {
        const v = x[(i + shift) % size], u = y[i];
        if (v < 0 || u !== u) continue;
        if (v) { a += u; na++; } else { b += u; nb++; }
      }
      return na && nb ? { gap: a / na - b / nb, na, nb } : null;
    };
    const real = at(0);
    if (!real || real.na < PATTERN.each || real.nb < PATTERN.each) continue;
    tested++;
    let asBig = 0, slides = 0;
    for (let shift = 14; shift <= size - 14; shift++) {
      const r = at(shift);
      if (!r || r.na < PATTERN.each / 2 || r.nb < PATTERN.each / 2) continue;
      slides++;
      if (Math.abs(r.gap) >= Math.abs(real.gap)) asBig++;
    }
    const p = (asBig + 1) / (slides + 1);
    const yes = rated.filter((d) => f.on(d) === true), no = rated.filter((d) => f.on(d) === false);
    found.push({ id: f.id, name: f.name, withIt: mean(feels(yes))!, without: mean(feels(no))!, nWith: real.na, nWithout: real.nb, gap: real.gap, p });
  }
  found.sort((a, b) => a.p - b.p);
  let keep = -1;
  found.forEach((r, i) => { if (r.p <= (PATTERN.falseShare * (i + 1)) / tested) keep = i; });
  return found.slice(0, keep + 1).filter((r) => Math.abs(r.gap) >= PATTERN.gap).sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
}

/* ---- sentences ---- */

export const signed = (n: number, places = 1) => { const r = Number(n.toFixed(places)); return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r).toFixed(places); };
export function change(now: number | null, then: number | null, name: string, small = 0.15) {
  if (now === null || then === null) return "";
  const d = now - then;
  return Math.abs(d) < small ? `about the same as ${name}` : `${signed(d)} on ${name}`;
}
