// types.ts
// The words every other file uses. Dates are the person's own calendar dates, as "2026-09-17".

export type DateKey = string;
export type Feel = -2 | -1 | 0 | 1 | 2; // Drained, Low, Level, Good, Alive
export type Kind = "day" | "week" | "month" | "quarter" | "year";

// One of the things someone chose for a day. Three is the usual start. More can be added.
export type Task = {
  id: string;
  text: string;
  goal: string | null; // the goal it serves, if any
  state: "done" | "partly" | "no" | "moved" | null; // null until the evening
  moves?: number; // how many times it has been moved on
};

// One day. It exists as soon as anything is in it: the plan made the night before, or a mark ticked at lunch.
export type Day = {
  date: DateKey;
  closed: boolean; // true once the evening review is finished
  feel: Feel | null;
  sleep: number | null; // hours, last night
  three: Task[]; // what was planned for this day
  marks: Record<string, number>; // mark id -> 1 for a tick
  things: string[]; // what got the day
  people: string[]; // who was there
  line: string; // the one thing worth remembering
  asked: { id: string; answer: string } | null; // tonight's question
  starred?: boolean; // chosen as the line of its week
};

export type Goal = {
  id: string;
  text: string;
  kind: Exclude<Kind, "day">; // which review it belongs to
  period: string; // "2026-09-20" (a week, by its last day), "2026-09", "2026-Q3" or "2026"
  parent: string | null; // the bigger goal it serves
  measure: { type: "tick" } | { type: "times"; target: number } | { type: "number"; from: number; target: number; unit: string };
  log: { id?: string; date: DateKey; value: number }[]; // times: how many that day. number: the new reading. tick: 1 when done. id: names the entry, so the same one can’t count twice
  dropped?: boolean;
};

// Something to do most weeks. "Mark" on screen, never "habit": it takes the pressure off.
export type Mark = { id: string; name: string; perWeek: number; since: DateKey; until: DateKey | null };

// Something carried through the year: a job, a course, a person to look after.
export type Thing = { id: string; name: string; state: "running" | "stalled" | "idea" | "finished" | "stopped"; start: DateKey | null; end: DateKey | null };

export type Person = { id: string; name: string; want: "more" | "same" | "less" | null };
export type Forecast = { id: string; text: string; chance: number; made: DateKey; due: DateKey; outcome: "yes" | "no" | null };
export type Watch = { id: string; name: string; unit: string; better: "up" | "down"; log: { date: DateKey; value: number }[] }; // a number to keep an eye on
export type Areas = Record<string, { matters: number | null; got: number | null }>;

export type Reading = { on: DateKey; reply: unknown }; // what Claude sent back, if they asked. The shapes are in lib/server/ai.ts
// How a goal stood when its review closed: what was set, what happened, and what they decided.
export type GoalMark = "done" | "carry" | "let" | null;
export type GoalCheck = {
  id: string;
  text: string;
  kind: Exclude<Kind, "day">;
  period: string;
  value: number;
  from: number;
  target: number;
  share: number;
  pace: "done" | "ahead" | "on pace" | "behind" | "missed" | "dropped" | "open";
  chosen: number; // daily things picked for it
  done: number; // of those, how many were finished
  mark: GoalMark;
};
export type Week = { period: string; on: DateKey; star: DateKey | null; see: string; block: string; then: string; gave: string; took: string; checks?: GoalCheck[]; claude?: Reading };
export type Month = { period: string; on: DateKey; star: DateKey | null; name: string; areas: Areas; keep: string; stop: string; start: string; checks?: GoalCheck[]; claude?: Reading };
export type Quarter = { period: string; on: DateKey; replay: Record<"title" | "expected" | "happened" | "knew" | "difference" | "next", string>; moved: string; instead: string; drop: string; checks?: GoalCheck[]; claude?: Reading };

// Everything a person has, in one place. The app holds this in memory and every page is worked out from it.
export type Book = {
  settings: Settings;
  days: Day[];
  weeks: Week[];
  months: Month[];
  quarters: Quarter[];
  goals: Goal[];
  marks: Mark[];
  things: Thing[];
  people: Person[];
  forecasts: Forecast[];
  watches: Watch[];
};

export type Settings = {
  opens: number; // minutes after midnight when the evening opens. 1080 is 6 pm
  remindAt: number; // when to send the nudge. 1230 is 8:30 pm
  weekEnds: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 is Sunday
};
export type Moment = { date: DateKey; minutes: number }; // a wall-clock time, wherever the person is
