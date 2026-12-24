// sample.ts
// A made-up year for a made-up person. Used by the tests, by "Look around first" on the welcome screen,
// and by the people at Apple and Google who check the app before it goes live. Nobody in it is real.
import type { Areas, Book, DateKey, Day, Feel, Goal, Month, Person, Quarter, Task, Thing, Week } from "./types";
import { addDays, daysBetween, firstDay, lastDay, periodOf, weekday } from "./schedule";

const Y = 2026;
const settings = { opens: 1080, remindAt: 1230, weekEnds: 0 as const };

const people: Person[] = [
  { id: "dad", name: "Dad", want: "more" }, { id: "mum", name: "Mum", want: "same" }, { id: "cousin", name: "My cousin", want: "less" },
  { id: "sister", name: "My sister", want: "more" }, { id: "runners", name: "The Tuesday runners", want: "same" }, { id: "friend", name: "An old friend", want: null },
];
const things: Thing[] = [
  { id: "teach", name: "Teaching, Grade 5", state: "running", start: `${Y - 2}-01-05`, end: null },
  { id: "diploma", name: "Night-school diploma", state: "running", start: `${Y}-01-07`, end: null },
  { id: "cakes", name: "Weekend cakes", state: "running", start: `${Y}-03-05`, end: null },
  { id: "choir", name: "Choir", state: "running", start: `${Y - 4}-02-01`, end: null },
  { id: "farm", name: "Helping Dad on the farm", state: "running", start: `${Y - 9}-01-01`, end: null },
  { id: "licence", name: "Driving licence", state: "finished", start: `${Y}-02-03`, end: `${Y}-06-13` },
  { id: "half", name: "Half marathon", state: "finished", start: `${Y}-05-03`, end: `${Y}-09-20` },
  { id: "spanish", name: "Spanish lessons", state: "stalled", start: `${Y}-04-08`, end: null },
  { id: "wedding", name: "Wedding committee", state: "finished", start: `${Y}-07-03`, end: `${Y}-10-17` },
  { id: "shop", name: "Online cake shop", state: "stalled", start: `${Y}-08-05`, end: null },
  { id: "podcast", name: "Podcast with a friend", state: "idea", start: `${Y}-11-12`, end: null },
  { id: "dance", name: "Evening dance class", state: "stopped", start: `${Y}-01-10`, end: `${Y}-03-18` },
];

// date, how it felt, who was there, the line. A star marks the line chosen for its week.
const LINES = `
01-01 0 mum First evening of this. Rice, beans, everyone asleep by ten.
01-04* 1 dad,mum Dad laughed so hard at lunch he had to leave the table.
01-06 0 - Thirty-eight new names. I got thirty-one.
01-07 1 - First night of the diploma. Oldest in the room, and the only one with a pen.
01-10* 1 - Dance class. My left foot is a separate person.
01-14 0 - Wrote half an essay standing up on the bus.
01-16* 0 - Handed in the first assignment at two in the morning.
01-19 -1 - Found the typo. It was in line one.
01-22 1 - A boy who never speaks told me his goat’s name.
01-25* 1 - Slept nine hours. I’d forgotten what that’s like.
01-29 -1 cousin Told my cousin I was fine, twice, in one phone call.
01-31* 0 - Counted the debt properly for the first time. Sixty thousand. It’s better to know.
02-03* 1 - First driving lesson. Stalled eleven times on the hill.
02-05 1 - Read to the whole class and nobody looked at the window.
02-08 1 - The tenors came in early and we all kept going.
02-11* 0 - Essay back. “Clear thinking, late thinking.” Fair.
02-14 1 mum Mum and I ate the cake I’d burned. We cut the top off.
02-17* 2 - Got up the hill. The instructor clapped once and stopped himself.
02-21 1 dad Dad showed me how to check the oil. Twice, because I’d pretended the first time.
02-24 0 - Nobody asked me for anything after six o’clock.
02-26* 1 - Six of them stayed behind to read. I said it was for fun, and then it was.
03-02 -1 - Parents’ evening. Four hours on a very small chair.
03-05* 1 - First cake for somebody who isn’t family. She paid before she tasted it.
03-09 0 - Rain on the tin roof, thirty-eight children, no lesson. We listened to it.
03-12* -2 - The oven died with a cake inside it.
03-14 -1 mum Borrowed an oven. It has one temperature.
03-18* 0 - Stopped the dance class. Said it out loud and felt lighter.
03-20 -1 - The repair man said a number and I laughed.
03-24 0 - I can reverse now, if nobody’s watching.
03-26* 1 - The quiet one read a whole page. She didn’t look up until the end.
03-31* 0 - First quarter done. The debt’s at fifty-four. The oven is why it isn’t fifty.
04-04 1 dad Helped Dad mend the fence. We said about ten words, all of them about the fence.
04-08* 0 friend Signed up for Spanish because a friend did. We’ll see.
04-12 1 - Four cakes sold after choir. I’d only taken three.
04-15* -1 - Two hours in a queue for a form I could have printed.
04-19 0 - Watered everything. Sat down. That was the day.
04-22* 0 friend Spanish: I can now say that the library is closed.
04-25 1 - Baked for four birthdays and went to none of them.
04-28* 1 dad Rang Dad on the walk home. He’d been about to ring me.
04-30 0 - Quiet month. I’d like to remember that it was allowed.
05-03 1 - Signed up for the half marathon. I can’t run two kilometres.
05-05* 1 runners First run with the others. Two kilometres, and I walked one of them.
05-09 1 - A stranger rang to order a cake. Someone had given her my number.
05-12* 2 runners Ran three without stopping. Nobody said anything. We all knew.
05-16 1 sister My sister came for the weekend and alphabetised my spices.
05-19 1 runners It rained and all five of them still turned up.
05-21* 1 - Five of my six are reading. The sixth is pretending, and he’s good at it.
05-25 -1 - Marking until midnight. Never again, says the woman who says it every term.
05-28 0 - Skipped Spanish and felt relieved, which I suppose is an answer.
05-31* 1 - Ran five along the river before anyone was up.
06-02 1 runners Test booked. The thirteenth.
06-06* 2 dad Dad and I drove his pickup round the field until dark.
06-09 2 runners Seven kilometres. My legs did it without asking me.
06-13 2 dad,mum Passed. First time. I sat in the car park and rang everyone.
06-14* 2 mum Drove Mum to the lake and back. She slept the whole way home with the windows down.
06-18* 2 - He read me the whole chapter. He wasn’t pretending.
06-23 1 runners Ran without my watch. No idea how far. Far.
06-27* 1 sister Made forty cupcakes and ate none. A first.
06-30 1 runners Halfway. The debt’s at forty-eight and I can drive.
07-03* 0 cousin Said yes to the wedding committee before my cousin had finished asking.
07-07 1 runners Ran straight from the meeting. Ran off the meeting, really.
07-10* -1 cousin Three hours about chairs.
07-16* 1 - Thirty-four of them can read on their own now. In January it was twenty-nine.
07-21 -1 runners The seating plan has a seating plan.
07-24* -2 cousin Cried in the car about chairs. It wasn’t about chairs.
07-26 1 runners Twelve kilometres. The last two on a banana.
07-31* -1 - The last two weeks were chairs. I want that written down.
08-01 1 dad Dad drove the cakes into town. Six orders, two of them on his knees.
08-05* 1 sister My sister took photos for the shop. My cakes look like somebody else’s.
08-08 0 dad Dad again, with the cakes. He’s started wearing a clean shirt for it.
08-11 1 runners Thirteen kilometres. Talked the whole way, which is how you know.
08-14* -1 - The shop is ready. I haven’t pressed the button. I’ll do it tomorrow.
08-17 -1 - I didn’t press the button.
08-20 -1 - Ten hours at school, two at the college, one on chairs.
08-22* 1 dad Dad sold a cake off the back of the pickup. At a profit.
08-27 -2 - Slept three hours. Shouted at someone who didn’t deserve it, and he’s eleven.
08-28* 0 - Said sorry to him in front of everyone. He said it’s okay, teacher, you were hungry.
08-31 0 - The phone sleeps in the kitchen from tonight.
09-01 1 runners First night without the phone. I heard an owl.
09-03 1 - Thirty-six of thirty-eight. I wrote it on my hand.
09-06* 2 runners Eighteen kilometres. I could have gone on, and I was told not to.
09-07 0 - Asked for a quieter week and got one, which tells me I could have asked before.
09-08 1 runners Easy eight. Someone asked if I was nervous and I said no, too fast.
09-10 1 - Essay draft done at the library, not at home. That’s the trick, then.
09-12 1 dad Dad bought me new laces. He’d noticed the old ones.
09-13* 1 runners Last long run. Everything from here is rest, they say.
09-18 1 - Can’t eat. Can’t stop eating.
09-20* 2 dad,runners 2:21. I ran all of it. Dad was at the barrier with my old school jumper.
09-21 2 - Couldn’t get down the stairs. Told everyone why.
09-24* 1 - They’d made a card. Thirty-eight signatures, one of them upside down.
09-27 1 - Did nothing, on purpose, all day.
09-30 1 - Quarter closed. One thing finished, properly, with a medal on it.
10-02* -1 cousin Meeting, fitting, meeting.
10-06 0 runners Ran four and walked home with the others. Nobody minded.
10-08* -1 - The person doing the flowers has stopped answering. So I’m doing the flowers.
10-13 -2 runners Went for the last ten minutes of the run, in school shoes.
10-15 -2 cousin Iced ninety biscuits. Wrote the wrong name on nine.
10-17* 1 cousin,dad,mum,sister They’re married. It was beautiful. I held a door for most of it.
10-18 -2 - Couldn’t get up. Not tired. Ill.
10-27* -2 mum Nine days. First shower standing up.
10-30 -1 - Back at school. They’d been told to be gentle, and were terrifying.
11-03 1 runners Ran two kilometres and walked three. It counted.
11-05* 1 - Sat with a pupil’s grandmother for two hours. Nobody else had come.
11-08 -1 - Opened the first paper at nine at night, read it, and closed the laptop.
11-12* -2 friend Missed both papers. Told nobody. Talked for an hour about starting a podcast.
11-18 -1 - Walked past the college on the other side of the road.
11-20* 1 - My six are on the board at school, under “Readers”.
11-24 1 runners Cold enough to see our breath. Nobody turned back.
11-28* 1 dad Dad and I fixed the gate. He asked about the papers. I told him.
12-02* 0 - Rang the college. They didn’t shout. There’s a form.
12-08 1 runners Talked about next year’s race for the whole of a run.
12-11* 2 - School closed. Thirty-eight hugs, some of them sticky.
12-18* 1 - Three cakes out, three in. The kitchen looks like weather.
12-22 1 dad Dad asked what I write every night. I read him the lake.
12-25* 2 cousin,dad,mum,sister Fourteen at the table. I made the pudding and nobody got up.
12-30 1 - Read January back. I was so worried about that oven.
12-31* 1 mum Last one. Rice and beans again. Everyone asleep by ten.`
  .trim().split("\n").map((l) => {
    const m = l.match(/^(\d\d-\d\d)(\*?) (-?\d) (\S+) (.+)$/)!;
    return { date: `${Y}-${m[1]}`, star: m[2] === "*", feel: Number(m[3]) as Feel, people: m[4] === "-" ? [] : m[4].split(","), line: m[5] };
  });

const NAMES = ["Everything at once", "Learning to stall", "The oven month", "Allowed to be quiet", "Two kilometres", "Windows down", "Chairs", "The button", "2:21", "Held the door", "Both papers", "Rice and beans"];
const STARS = ["01-16", "02-03", "03-12", "04-28", "05-12", "06-14", "07-24", "08-14", "09-20", "10-17", "11-12", "12-25"];
const BASE = [0, 0.45, -0.75, -0.05, 0.4, 1.15, -0.35, -0.75, 0.95, -1.4, -0.2, 0.55]; // how each month tended to feel
const SLEEP = [5.8, 6, 5.5, 6, 5.9, 6.1, 4.8, 4.6, 5.8, 4.7, 5.1, 5.9];
const KEPT = [0.84, 0.82, 0.62, 0.62, 0.8, 0.86, 0.62, 0.72, 0.9, 0.4, 0.55, 0.8]; // share of evenings closed
const GOT: Record<string, number[]> = { // matters, then January to December
  family: [9, 7, 7, 6, 8, 7, 9, 5, 6, 8, 6, 7, 9], love: [7, 5, 5, 4, 5, 5, 6, 4, 4, 5, 4, 5, 5], friends: [8, 4, 4, 3, 5, 7, 7, 4, 4, 7, 2, 4, 5],
  body: [8, 3, 4, 3, 4, 7, 8, 7, 7, 9, 2, 5, 6], rest: [8, 5, 5, 4, 6, 5, 6, 2, 2, 5, 1, 3, 5], work: [7, 8, 8, 8, 7, 8, 9, 8, 7, 9, 5, 8, 9],
  money: [8, 3, 4, 3, 4, 5, 5, 5, 5, 6, 5, 6, 6], learning: [7, 7, 7, 6, 7, 6, 6, 5, 5, 7, 3, 2, 5], faith: [8, 7, 7, 7, 7, 7, 7, 5, 5, 7, 4, 6, 7], giving: [6, 5, 6, 5, 4, 5, 6, 6, 3, 5, 4, 6, 6],
};
const POOL: Record<string, string[]> = {
  teach: ["Mark the maths books", "Plan Friday’s reading", "Thursday group: the six", "Ring two parents", "Finish the reports", "Make the word cards", "Sort the book corner"],
  diploma: ["Read chapter four", "Write 300 words of the essay", "An hour at the library", "Reply to the tutor", "Fix the references"],
  cakes: ["Bake the Saturday order", "Ice the birthday cake", "Buy boxes", "Send the invoices", "Answer the cake messages"],
  licence: ["Driving lesson at five", "Practise the hill", "Learn ten road signs"], half: ["Easy run", "Tuesday run with the others", "Stretch for ten minutes", "Long run before breakfast"],
  wedding: ["Ring the tent people", "Finish the guest list", "Committee at seven", "Pay the deposit"], shop: ["Write three shop descriptions", "Open the shop"],
  farm: ["Drive Dad to the feed store", "Help with the fence"], choir: ["Choir at four"], spanish: ["Spanish at six"],
  home: ["Ring Mum", "Do the washing", "Walk home instead of the bus", "Cook something green", "Bed by half past ten", "Pay the electricity", "Read ten pages", "Clear the table"],
};

export function sampleBook(start = 1239): Book {
  let seed = start;
  const rnd = () => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9) >>> 0; let t = Math.imul(seed ^ (seed >>> 13), 3266489917) >>> 0; t ^= t >>> 16; return (t >>> 0) / 4294967296; };
  const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const said = new Map(LINES.map((l) => [l.date, l]));
  const on = (id: string, d: DateKey) => { const t = things.find((x) => x.id === id)!; return (t.start ?? "") <= d && (!t.end || d <= t.end); };

  /* ---- goals ---- */
  const goals: Goal[] = [];
  const goal = (g: Omit<Goal, "log"> & { log?: Goal["log"] }) => { goals.push({ log: [], ...g }); return g.id; };
  const reading = [29, 29, 30, 31, 32, 33, 34, 34, 36, 36, 36, 36], debt = [60, 57, 54, 52.5, 50, 48, 46, 44, 41.5, 40, 37.5, 35], saved = [18, 19, 18.5, 21, 24, 27, 28, 30, 33, 33.5, 37, 41];
  const monthly = (xs: number[], day = 28, k = 1) => xs.map((v, i) => ({ date: `${Y}-${String(i + 1).padStart(2, "0")}-${day}`, value: v * k }));
  goal({ id: "y-read", text: "All 38 of my class reading on their own", kind: "year", period: `${Y}`, parent: null, measure: { type: "number", from: 29, target: 38, unit: "" }, log: monthly(reading, 3).map((e, i) => (i === 6 ? { ...e, date: `${Y}-07-16` } : e)) });
  goal({ id: "y-debt", text: "Bring the debt down to 30,000", kind: "year", period: `${Y}`, parent: null, measure: { type: "number", from: 60000, target: 30000, unit: "" }, log: monthly(debt, 28, 1000) });
  goal({ id: "y-drive", text: "Pass my driving test", kind: "year", period: `${Y}`, parent: null, measure: { type: "tick" }, log: [{ date: `${Y}-06-13`, value: 1 }] });
  goal({ id: "y-half", text: "Run a half marathon", kind: "year", period: `${Y}`, parent: null, measure: { type: "tick" }, log: [{ date: `${Y}-09-20`, value: 1 }] });
  const q = (n: number, id: string, text: string, parent: string | null, measure: Goal["measure"], log: Goal["log"] = [], dropped = false) => goal({ id: `q${n}-${id}`, text, kind: "quarter", period: `${Y}-Q${n}`, parent, measure, log, dropped });
  const num = (from: number, target: number, unit = ""): Goal["measure"] => ({ type: "number", from, target, unit });
  const at = (md: string, value = 1) => ({ date: `${Y}-${md}`, value });
  q(1, "debt", "Debt under 54,000", "y-debt", num(60000, 54000), [at("01-28", 60000), at("02-28", 57000), at("03-28", 54000)]);
  q(1, "drive", "Twelve driving lessons", "y-drive", { type: "times", target: 12 }, ["02-03", "02-10", "02-17", "02-24", "03-03", "03-10", "03-17", "03-22", "03-24", "03-27"].map((d) => at(d)));
  q(1, "group", "Start a reading group for the six who are behind", "y-read", { type: "tick" }, [at("02-26")]);
  q(2, "drive", "Pass my driving test", "y-drive", { type: "tick" }, [at("06-13")]);
  q(2, "run", "Run ten kilometres without stopping", "y-half", num(0, 10, "km"), [at("05-05", 1), at("05-12", 3), at("05-31", 5), at("06-09", 7), at("06-21", 8.5), at("06-28", 10)]);
  q(2, "debt", "Debt under 48,000", "y-debt", num(54000, 48000), [at("04-28", 52500), at("05-28", 50000), at("06-28", 48000)]);
  q(3, "run", "Long run up to 19 km", "y-half", num(10, 19, "km"), [at("07-12", 11), at("07-26", 12), at("08-09", 13), at("08-23", 15.5), at("09-06", 18), at("09-13", 19)]);
  q(3, "read", "36 of 38 reading on their own", "y-read", num(33, 36), [at("07-16", 34), at("08-20", 34), at("09-03", 36)]);
  q(3, "shop", "Open the online cake shop", "y-debt", { type: "tick" }, [], true);
  q(4, "papers", "Both diploma papers in", null, { type: "tick" });
  q(4, "debt", "Debt under 36,000", "y-debt", num(41500, 36000), [at("10-28", 40000), at("11-28", 37500), at("12-28", 35000)]);
  q(4, "read", "The last two reading by the holidays", "y-read", num(36, 38), [at("10-03", 36), at("11-03", 36), at("12-03", 36)]);

  const marks = [
    { id: "run", name: "Ran", perWeek: 3, since: `${Y}-05-05`, until: null }, { id: "dad", name: "Rang Dad", perWeek: 3, since: `${Y}-02-01`, until: null },
    { id: "read", name: "Read ten pages", perWeek: 4, since: `${Y}-01-01`, until: null }, { id: "phone", name: "Phone out of the bedroom", perWeek: 5, since: `${Y}-08-31`, until: null },
  ];

  /* ---- weeks' and months' goals ---- */
  const weekGoals = (end: DateKey) => {
    const start = addDays(end, -6), Q = periodOf("quarter", end, settings), qn = Q.slice(6), mo = +end.slice(5, 7);
    const parent = (id: string) => (goals.some((g) => g.id === `q${qn}-${id}`) ? `q${qn}-${id}` : null);
    const id = (x: string) => `w${end}-${x}`;
    if (on("half", end) || (mo >= 11 && end > `${Y}-11-01`)) goal({ id: id("run"), text: "Run three times", kind: "week", period: end, parent: parent("run"), measure: { type: "times", target: 3 } });
    else if (on("licence", end)) goal({ id: id("drive"), text: "One driving lesson", kind: "week", period: end, parent: parent("drive"), measure: { type: "tick" } });
    if (end >= `${Y}-03-01`) goal({ id: id("group"), text: "Thursday group", kind: "week", period: end, parent: parent("read") ?? parent("group") ?? "y-read", measure: { type: "tick" } });
    if (end === `${Y}-09-13`) goal({ id: id("draft"), text: "Finish the essay draft", kind: "week", period: end, parent: null, measure: { type: "tick" }, log: [{ date: `${Y}-09-10`, value: 1 }] });
    else if (end >= `${Y}-01-11`) goal({ id: id("lib"), text: "Two evenings at the library", kind: "week", period: end, parent: parent("papers"), measure: { type: "times", target: 2 } });
    return start;
  };
  for (let e = `${Y}-01-04`; e <= `${Y}-12-27`; e = addDays(e, 7)) weekGoals(e);
  for (let m = 1; m <= 12; m++) {
    const p = `${Y}-${String(m).padStart(2, "0")}`, qn = Math.ceil(m / 3), has = (id: string) => (goals.some((g) => g.id === `q${qn}-${id}`) ? `q${qn}-${id}` : null);
    if (m >= 5 && m !== 10) goal({ id: `m${m}-run`, text: m === 9 ? "Twelve runs, then the race" : "Twelve runs", kind: "month", period: p, parent: has("run"), measure: { type: "times", target: 12 } });
    if (m >= 3) goal({ id: `m${m}-group`, text: "Thursday group, every week", kind: "month", period: p, parent: has("read") ?? has("group") ?? "y-read", measure: { type: "times", target: 4 } });
    goal({ id: `m${m}-pay`, text: m === 9 ? "Pay 2,500 off the debt" : "Put the cake money into the debt", kind: "month", period: p, parent: has("debt"), measure: { type: "tick" }, log: debt[m - 1] < (debt[m - 2] ?? 61) ? [{ date: `${p}-28`, value: 1 }] : [] });
  }
  const bump = (kind: "week" | "month", d: DateKey, id: string) => {
    const g = goals.find((x) => x.kind === kind && x.period === periodOf(kind, d, settings) && x.id.endsWith(`-${id}`));
    if (!g) return;
    if (g.measure.type === "tick") { if (!g.log.length) g.log.push({ date: d, value: 1 }); } else g.log.push({ date: d, value: 1 });
  };

  /* ---- days ---- */
  const days: Day[] = [];
  let drift = 0, away = 0, carried: Task | null = null;
  for (let i = 0; i < 365; i++) {
    const date = addDays(`${Y}-01-01`, i), m = +date.slice(5, 7) - 1, w = weekday(date), l = said.get(date);
    drift = 0.45 * drift + 0.75 * gauss();
    if (date >= `${Y}-10-19` && date <= `${Y}-10-26`) { carried = null; continue; } // ill
    let closed = true;
    if (away > 0 && !l) { away--; closed = false; } else { away = 0; if (!l && rnd() > KEPT[m]) { closed = false; if (rnd() < 0.3) away = 1 + Math.floor(rnd() * 2); } }

    /* what got the day */
    const got: string[] = [];
    const maybe = (id: string, p: number) => { if (on(id, date) && rnd() < p) got.push(id); };
    if (w >= 1 && w <= 5 && date < `${Y}-12-12`) maybe("teach", 0.94);
    if (w === 1 || w === 3) maybe("diploma", m >= 9 ? 0.25 : 0.92);
    if (w === 5 || w === 6) maybe("cakes", 0.7);
    if (w === 6) maybe("farm", 0.45);
    if (w === 0) maybe("choir", 0.55);
    if (w === 2 || w === 6) maybe("licence", 0.55);
    if (w === 3 && date < `${Y}-06-01`) maybe("spanish", 0.5);
    if (w === 1 || w === 4 || w === 5) maybe("wedding", m === 9 ? 0.9 : 0.62);
    if (w === 6 && m === 0) maybe("dance", 0.7);
    if (date >= `${Y}-08-05` && date <= `${Y}-08-20`) maybe("shop", 0.4);
    const runChance = date > `${Y}-09-28` ? [0.6, 0.1, 1, 0.1, 0.5, 0.1, 0.1][w] : [0.93, 0.06, 1, 0.08, 0.86, 0.06, 0.4][w], roll = rnd();
    const ran = date >= `${Y}-05-05` && (w === 2 || roll < runChance) && !(date > `${Y}-10-17` && date < `${Y}-11-03`) && !(m === 9 && w !== 2) && !(date > `${Y}-09-20` && date < `${Y}-09-29`);
    if (ran && on("half", date) && (w === 0 || rnd() < 0.35)) got.push("half");
    if (l && /2:21/.test(l.line)) got.splice(0, 9, "half");

    /* sleep, people, marks */
    const wed = got.includes("wedding");
    let sleep = Math.round((SLEEP[m] + (w === 0 || w === 6 ? 0.8 : -0.15) - (wed ? 0.35 : 0) + (date >= `${Y}-08-31` && m === 8 ? 0.3 : 0) + 0.75 * gauss()) * 4) / 4;
    if (l && /nine hours/.test(l.line)) sleep = 9;
    if (l && /three hours\. Shouted/.test(l.line)) sleep = 3;
    sleep = Math.min(9.5, Math.max(3, sleep));
    const who = new Set(l?.people ?? []);
    if (ran && w === 2) who.add("runners");
    if (got.includes("farm") || (w === 0 && rnd() < 0.42)) who.add("dad");
    if (w === 0 && rnd() < 0.55) who.add("mum");
    if (wed && rnd() < 0.55) who.add("cousin");
    if (rnd() < 0.03) who.add("sister");
    if (rnd() < 0.05) who.add("friend");
    const rang = date >= `${Y}-02-01` && !who.has("dad") && rnd() < (w >= 1 && w <= 5 ? 0.45 : 0.15);
    const read = rnd() < (m <= 1 || m === 3 || m === 11 ? 0.62 : m === 6 || m === 7 || m === 9 ? 0.22 : 0.45);
    const phone = date >= `${Y}-08-31` && rnd() < (m === 8 ? 0.86 : m === 9 ? 0.35 : 0.6);

    /* how it felt */
    const latent = BASE[m] + [0.35, -0.3, 0, -0.1, 0, 0.05, 0.4][w] + (ran ? 0.95 : -0.2) + 0.6 * (sleep - SLEEP[m]) - (wed ? 0.8 : 0) + (who.has("dad") ? 0.3 : 0) + 0.85 * drift;
    const feel = l ? l.feel : (Math.max(-2, Math.min(2, Math.round(latent * 0.92))) as Feel);

    /* the three */
    const group = w === 4 && !(date > `${Y}-10-17` && date < `${Y}-10-30`) && date < `${Y}-12-11` && date >= `${Y}-02-26` && rnd() < 0.9;
    const lib = (w === 1 || w === 3) && got.includes("diploma") && date >= `${Y}-01-07`;
    const lesson = got.includes("licence");
    const texts: { text: string; goal: string | null; sure?: boolean }[] = [];
    const wk = periodOf("week", date, settings), link = (x: string) => (goals.some((g) => g.id === `w${wk}-${x}`) ? `w${wk}-${x}` : null);
    if (ran) texts.push({ text: w === 2 ? "Tuesday run with the others" : w === 0 ? "Long run before breakfast" : "Easy run", goal: link("run"), sure: true });
    if (group) texts.push({ text: "Thursday group: the six", goal: link("group"), sure: true });
    if (lesson) texts.push({ text: "Driving lesson at five", goal: link("drive"), sure: true });
    if (lib) texts.push({ text: pick(POOL.diploma), goal: link("lib") ?? link("draft") });
    for (const id of got) if (texts.length < 3 && !["half", "diploma", "licence"].includes(id)) { const t = pick(POOL[id] ?? POOL.home); if (!texts.some((x) => x.text === t)) texts.push({ text: t, goal: null }); }
    while (texts.length < 3) { const t = pick(POOL.home); if (!texts.some((x) => x.text === t)) texts.push({ text: t, goal: null }); }
    const three: Task[] = texts.slice(0, 3).map((t, k) => {
      const r = rnd() + 0.07 * feel;
      return { id: `t${date}-${k}`, text: t.text, goal: t.goal, state: t.sure || (t.goal?.endsWith("-lib") && r > 0.2) ? "done" : r > 0.36 ? "done" : r > 0.24 ? "partly" : r > 0.12 ? "moved" : "no" };
    });
    if (carried && !three.some((t) => t.text === carried!.text)) three[2] = { ...three[2], text: carried.text, goal: carried.goal, moves: (carried.moves ?? 0) + 1 };
    carried = three.find((t) => t.state === "moved") ?? null;
    if (rnd() < 0.05) { three.length = 0; carried = null; }

    if (ran) { bump("week", date, "run"); bump("month", date, "run"); }
    if (group) { bump("week", date, "group"); bump("month", date, "group"); }
    if (lesson) bump("week", date, "drive");
    if (three.some((t) => t.goal?.endsWith("-lib") && t.state === "done")) bump("week", date, "lib");
    if (!closed) { // ticked in passing, never closed
      if (ran || group) days.push({ date, closed, feel: null, sleep: null, three: three.map((t) => (t.goal ? t : { ...t, state: null })), marks: { ...(ran && { run: 1 }) }, things: [], people: [], line: "", asked: null });
      carried = null;
      continue;
    }
    days.push({ date, closed, feel, sleep: rnd() < 0.04 ? null : sleep, three, marks: { ...(ran && { run: 1 }), ...(rang && { dad: 1 }), ...(read && { read: 1 }), ...(phone && { phone: 1 }) }, things: got.length ? got.slice(0, 3) : rnd() < 0.5 ? ["farm"] : [], people: [...who], line: l?.line ?? "", asked: null, ...(l?.star && { starred: true }) });
  }

  /* ---- longer reviews ---- */
  const weeks: Week[] = [];
  const SEE: Record<string, [string, string, string, string, string]> = {
    "09-06": ["Every good day this week had a run or Dad in it.", "I answered messages in bed until midnight", "the phone goes in the kitchen at ten", "The long run. An owl.", "Two hours on the seating plan."],
    "08-30": ["Four nights under five hours, and the shouting came after the worst of them.", "A meeting that ended at eleven", "I’ll leave at nine whatever’s being discussed", "The apology. His answer.", "Chairs."],
    "08-23": ["Saturdays are holding the week up.", "Marking and the shop both wanted Thursday", "marking goes first and the shop waits", "Dad and the pickup.", "Thinking about the button."],
    "08-16": ["I’ve said ‘tomorrow’ about the shop three days running.", "I was scared someone would order", "I’ll ask my sister to press it", "Thirteen kilometres.", "The shop."],
    "08-09": ["Better week. My sister was here for two days of it.", "Nothing much", "", "My sister.", ""],
    "07-26": ["The committee got nine hours. Nobody at school got nine hours of me.", "I said yes to the seating plan in the room", "I’ll say I’ll answer tomorrow", "Sunday’s run.", "The seating plan."],
    "06-14": ["I’ve never written ‘2’ four times in one week before.", "", "", "All of it.", ""],
    "10-11": ["I haven’t written about anything but the wedding for eleven days.", "Everyone rings me because I pick up", "I’ll ring back at six, all of them at once", "Walking home with the runners.", "The flowers."],
    "11-15": ["The papers and the podcast happened on the same day.", "Nobody knew the date but me", "I’ll tell one person every date", "The grandmother.", "Pretending."],
  };
  for (let e = `${Y}-01-04`; e <= `${Y}-12-27`; e = addDays(e, 7)) {
    if (e === `${Y}-10-25` || e === `${Y}-04-19` || e === `${Y}-11-22`) continue; // weeks they didn't close
    const s = SEE[e.slice(5)], star = LINES.find((l) => l.star && l.date > addDays(e, -7) && l.date <= e);
    weeks.push({ period: e, on: e, star: star?.date ?? null, see: s?.[0] ?? "", block: s?.[1] ?? "", then: s?.[2] ?? "", gave: s?.[3] ?? "", took: s?.[4] ?? "" });
  }
  const months: Month[] = NAMES.map((name, i) => {
    const period = `${Y}-${String(i + 1).padStart(2, "0")}`;
    const areas: Areas = Object.fromEntries(Object.entries(GOT).map(([k, v]) => [k, { matters: v[0], got: v[i + 1] }]));
    const K: Record<number, [string, string, string]> = { 5: ["Saturday lessons", "Marking after ten", "Longer runs"], 6: ["Tuesday runs", "Saying yes in the room", ""], 7: ["Sunday lunch", "Talking about the shop", "Phone in the kitchen"], 8: ["Phone in the kitchen. Library, not home.", "Late meetings", "Ring the tutor before the deadline, not after"] };
    return { period, on: lastDay("month", period), star: `${Y}-${STARS[i]}`, name, areas, keep: K[i]?.[0] ?? "", stop: K[i]?.[1] ?? "", start: K[i]?.[2] ?? "" };
  });
  const quarters: Quarter[] = [
    { period: `${Y}-Q1`, on: `${Y}-03-31`, replay: { title: "Stopping the dance class", expected: "To feel I’d failed at it.", happened: "I slept.", knew: "I knew I’d missed four. I was guessing that I’d miss it.", difference: "I said it to the teacher, so it was over.", next: "Say it sooner." }, moved: "The debt, by six thousand. The reading group exists.", instead: "The oven.", drop: "Dance." },
    { period: `${Y}-Q2`, on: `${Y}-06-30`, replay: { title: "Booking the test before I was ready", expected: "To fail once and pass in August.", happened: "Passed on 13 June.", knew: "I knew the hill. I was guessing about the parking.", difference: "There was a date, and Dad knew it.", next: "Book it first, then get ready." }, moved: "Everything, a bit. It was a good three months.", instead: "", drop: "Spanish, probably." },
    { period: `${Y}-Q3`, on: `${Y}-09-30`, replay: { title: "Saying yes to the committee, 3 July", expected: "Two meetings and some phone calls.", happened: "Fourteen weeks.", knew: "I knew my cousin would struggle to ask twice. I didn’t know nobody else had agreed.", difference: "I answered in the room.", next: "Same: show up for family. Different: say I’ll answer tomorrow." }, moved: "The race. Thirty-six readers.", instead: "The committee, about nine hours a week.", drop: "The shop, for now." },
  ];
  const f = (id: string, text: string, chance: number, made: string, due: string, outcome: "yes" | "no") => ({ id, text, chance, made: `${Y}-${made}`, due: `${Y}-${due}`, outcome });
  return {
    settings, people, things, goals, marks, days, weeks, months, quarters,
    forecasts: [
      f("f1", "I pass my driving test by 30 June", 70, "03-31", "06-30", "yes"), f("f2", "I’m still going to Spanish on 31 August", 80, "04-30", "08-31", "no"),
      f("f3", "The debt is under 45,000 on 31 August", 75, "06-30", "08-31", "yes"), f("f4", "I run the whole half marathon without walking", 45, "06-30", "09-20", "yes"),
      f("f5", "The online shop is open by 30 September", 85, "07-31", "09-30", "no"), f("f6", "Both diploma papers are in by 12 November", 70, "09-30", "11-12", "no"),
      f("f7", "I have twenty regular cake customers on 31 December", 40, "06-30", "12-31", "no"), f("f8", "I’ve closed 250 evenings by 31 December", 60, "06-30", "12-31", "yes"),
    ],
    watches: [
      { id: "save", name: "Savings", unit: "", better: "up", log: monthly(saved, 28, 1000) }, { id: "debt", name: "Debt", unit: "", better: "down", log: monthly(debt, 28, 1000) },
    ],
  };
}

// The same year, as it stood on one day. Nothing later leaks in.
export function asOf(book: Book, today: DateKey, closedToday: boolean): Book {
  const until = closedToday ? today : addDays(today, -1);
  const cut = <T extends { date: DateKey }>(xs: T[]) => xs.filter((x) => x.date <= until);
  return {
    ...book,
    days: closedToday ? cut(book.days) : [...cut(book.days), ...book.days.filter((d) => d.date === today).map((d) => ({ ...d, closed: false, feel: null, sleep: null, marks: {}, things: [], people: [], line: "", three: d.three.map((t) => ({ ...t, state: null })) }))], weeks: book.weeks.filter((w) => w.on <= until), months: book.months.filter((m) => m.on <= until), quarters: book.quarters.filter((q) => q.on <= until),
    goals: book.goals.filter((g) => firstDay(g.kind, g.period) <= today && !(g.id === "y-half" && today < `${Y}-05-03`)).map((g) => ({ ...g, log: cut(g.log), dropped: g.dropped && lastDay(g.kind, g.period) <= until })),
    marks: book.marks.filter((m) => m.since <= today),
    things: book.things.filter((t) => (t.start ?? "") <= today).map((t) => (t.end && t.end > until ? { ...t, end: null, state: "running" as const } : t.id === "spanish" && until < `${Y}-06-15` ? { ...t, state: "running" as const } : t.id === "shop" && until < `${Y}-09-05` ? { ...t, state: "running" as const } : t)),
    forecasts: book.forecasts.filter((x) => x.made <= until).map((x) => (x.due > until ? { ...x, outcome: null } : x)),
    watches: book.watches.map((w) => ({ ...w, log: cut(w.log) })),
  };
}
export const daysIntoYear = (d: DateKey) => daysBetween(`${d.slice(0, 4)}-01-01`, d) + 1;
