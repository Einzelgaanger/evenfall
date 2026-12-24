// questions.ts
// One question a night, chosen by simple rules from what the person has written. No AI in this.
import type { Book, DateKey, Feel } from "./types";
import { addDays, daysBetween, firstDay, periodOf, weekday } from "./schedule";
import { progress } from "./goals";
import { said } from "./digest";

export type Question = { id: string; text: string };

// {x} is filled in by the rules below.
export const GENERAL: Question[] = [
  { id: "g-new", text: "What did you learn today that you didn’t know this morning?" },
  { id: "g-hour", text: "Which hour of today would you have again?" },
  { id: "g-skip", text: "Which hour would you give back?" },
  { id: "g-said", text: "What did you nearly say today?" },
  { id: "g-yes", text: "What did you say yes to today? Would you again?" },
  { id: "g-no", text: "What did you turn down, or wish you had?" },
  { id: "g-help", text: "Who helped you today, even a little?" },
  { id: "g-gave", text: "Who was better off for having seen you today?" },
  { id: "g-body", text: "What did your body ask for today? Did it get it?" },
  { id: "g-put-off", text: "What did you put off today, and what’s it waiting for?" },
  { id: "g-surprise", text: "What surprised you?" },
  { id: "g-same", text: "If tomorrow went exactly like today, what would you change first?" },
  { id: "g-proud", text: "What did you do today that nobody saw?" },
  { id: "g-worry", text: "What were you worried about this morning? How did it turn out?" },
  { id: "g-phone", text: "When did you reach for your phone without meaning to? What were you getting away from?" },
  { id: "g-money", text: "What did you spend money on today that was worth it?" },
  { id: "g-laugh", text: "What made you laugh?" },
  { id: "g-tell", text: "What would you tell someone about today, in one breath?" },
  { id: "g-carry", text: "What are you still carrying from today? Can it wait until morning?" },
  { id: "g-old", text: "What did you do today that you’ve wanted to do for a while?" },
  { id: "g-kind", text: "Where were you harder on yourself than you’d be on a friend?" },
  { id: "g-time", text: "What took longer than you thought? Why?" },
  { id: "g-energy", text: "When did you have the most energy today? What were you doing?" },
  { id: "g-ask", text: "What do you need to ask someone for?" },
  { id: "g-enough", text: "What was enough today?" },
  { id: "g-place", text: "Where were you happiest today? Be exact: which chair, which road." },
  { id: "g-change", text: "What have you changed your mind about lately?" },
  { id: "g-minute", text: "What took under five minutes and made the day better?" },
];
export const WEEKLY_GLAD: Question = { id: "w-glad", text: "Three things from this week you’re glad of. Small ones count." }; // once a week: more often wears it out

const REST = 28; // nights before a question can come back

// quiet: ids the person has switched off with "Don’t ask this again".
export function ask(book: Book, date: DateKey, feel: Feel | null, quiet: string[] = []): Question {
  const past = book.days.filter((d) => d.date < date && d.closed).sort((a, b) => (a.date < b.date ? 1 : -1));
  const lastAsked = (id: string) => past.find((d) => d.asked?.id === id)?.date ?? null;
  const free = (id: string, rest = REST) => { const l = lastAsked(id); return !quiet.includes(id) && (!l || daysBetween(l, date) >= rest); };
  const today = book.days.find((d) => d.date === date);

  // The first rule that fits wins. Each one is about something they can act on tonight.
  const rules: (() => Question | null)[] = [
    () => { // they've been away
      const gap = past.length ? daysBetween(past[0].date, date) - 1 : 0;
      return gap >= 3 && free("r-away", 7) ? { id: "r-away", text: `Good to see you. It’s been ${gap} evenings. What were they full of?` } : null;
    },
    () => { // the same task keeps moving
      const t = today?.three.find((x) => (x.moves ?? 0) >= 2 && x.state !== "done");
      return t && free(`r-moved-${t.id}`) ? { id: `r-moved-${t.id}`, text: `“${t.text}” has moved ${t.moves === 2 ? "twice" : `${t.moves} times`}. Is it too big, or not yours to do?` } : null;
    },
    () => (feel === 2 && free("r-alive", 10) ? { id: "r-alive", text: "What was in today that you could have again?" } : null),
    () => (feel === -2 && free("r-drained", 10) ? { id: "r-drained", text: "What would make tomorrow a little lighter? One thing you could drop, or ask for." } : null),
    () => (weekday(date) === book.settings.weekEnds && free(WEEKLY_GLAD.id, 6) ? WEEKLY_GLAD : null),
    () => { // a goal has slipped behind
      const live = book.goals.filter((g) => g.kind !== "week" && g.period === periodOf(g.kind, date, book.settings) && progress(g, date).pace === "behind");
      const g = live.find((x) => free(`r-behind-${x.id}`));
      return g ? { id: `r-behind-${g.id}`, text: `“${g.text}” is behind where it needs to be. What’s the smallest piece you could do this week?` } : null;
    },
    () => { // something they carry has gone quiet
      const from = addDays(date, -21);
      if (past.length < 21 || past[20].date < addDays(date, -40)) return null;
      const t = book.things.find((x) => x.state === "running" && (x.start ?? "") < from && !past.some((d) => d.date >= from && d.things.includes(x.id)) && free(`r-quiet-${x.id}`, 60));
      return t ? { id: `r-quiet-${t.id}`, text: `${t.name} hasn’t had a day in three weeks. Is that on purpose?` } : null;
    },
    () => { // only for people they said they want to see more of
      const from = addDays(date, -21);
      if (past.length < 21) return null;
      const p = book.people.find((x) => x.want === "more" && !past.some((d) => d.date >= from && d.people.includes(x.id)) && free(`r-person-${x.id}`, 45));
      return p ? { id: `r-person-${p.id}`, text: `You wanted more time with ${said(p.name)}. When could that be?` } : null;
    },
    () => (date === firstDay("month", periodOf("month", date, book.settings)) && free("r-month", 20) ? { id: "r-month", text: "New month. What would make you glad you had it?" } : null),
  ];
  for (const r of rules) { const q = r(); if (q) return q; }

  // Otherwise the general question they've gone longest without. A new one comes before a repeat.
  const pool = GENERAL.filter((q) => !quiet.includes(q.id));
  const list = pool.length ? pool : GENERAL;
  return list.map((q) => ({ q, last: lastAsked(q.id) ?? "" })).sort((a, b) => (a.last < b.last ? -1 : a.last > b.last ? 1 : 0))[0].q;
}

// Two weeks that were mostly low: show one quiet card with a link to people who can help. People close fewer evenings
// when things are bad, so seven are enough to go on. It isn't a diagnosis and it doesn't say so.
// At most once a fortnight, it can be turned off, and nothing about it is ever stored or sent.
export function heavySpell(book: Book, date: DateKey) {
  const recent = book.days.filter((d) => d.date <= date && d.date > addDays(date, -14) && d.feel !== null);
  return recent.length >= 7 && recent.filter((d) => d.feel! <= -1).length / recent.length >= 0.7;
}
