# The yearly review, word for word

This is the form behind `prototype-year.html`. Build it in Milestone 7. BUILD_GUIDE.md, section 13, says how it fits into the app and what fills it in before anyone opens it.

- Copy every word exactly. `{past}`, `{next}` and `{name}` are filled in at run time. The order here is the order on the page.
- **Where answers go.** Each sitting is one record, `year/{past}/<sitting>`, whose body is a flat object: `{ "gather.recall": "…", "gather.month.01.feel": 1 }`. The lists sit beside them as arrays with ids: `things` and `numbers` in Ledger and Gather, `questions` in Under the year, `people` in Mirror, `forecasts` in Commit. Where this file says *an item of kind thing*, it means an entry in that array.
- **Kinds.** *Long* is a box that grows, with **Ask me a follow-up** under it once Claude is in. *Long, no follow-up* is the same box without the button. *Line* is a single-line field. Everything else says what it is. All of it can be left blank.
- **At the foot of each sitting:** *Next is **Ledger**. List everything you were carrying, and where your hours went.* and the button **Go to Ledger**. After Commit: *That’s the last sitting. Your plan has put itself together on one page.* and **See the one page**.
- The prototype also has a page called Check-ins. **Leave it out.** The quarterly reviews do that job now.
- Names like `ledgerSentence` and `isAvoiding` are functions in `packages/core/src/yearly/calc.ts`, imported as `yearly.ledgerSentence`.

## 1. Gather · `gather` · looking back

*Lead:* Memory keeps the last few weeks and the loudest days. Start with what it gives you, then check it against the record.
*On the overview:* Rebuild the year from your calendar, photos and statements before you judge any of it. *You leave with:* A month-by-month record and the real numbers.

1. The first question, on its own.
2. **Now open the evidence.** Help: *Tick each one as you go through it.* Chips, each a tick: Calendar (`gather.source.calendar`), Camera roll (`gather.source.photos`), Bank and mobile money statements (`gather.source.money`), Messages (`gather.source.messages`), Sent email (`gather.source.email`), Notes app (`gather.source.notes`), Maps timeline (`gather.source.maps`), School or work records (`gather.source.records`).
3. **Walk through it month by month.** Help: *A line or two each: what happened, who was there, what changed. Then mark how the month felt, from −2 (drained) to +2 (alive).* Twelve rows, January to December: `gather.month.01.text` to `gather.month.12.text` (one row high, grows) and `gather.month.01.feel` to `gather.month.12.feel` (−2 Drained, −1 Low, 0 Level, +1 Good, +2 Alive). Above the rows, once anything is marked: the feeling chart, then `monthsSentence`.
4. **The numbers.** Help: *Look them up. If you have to guess, put a question mark after it. Leave out any you’d rather not write down.* A small table with the columns **January {past}** and **Now**, both free text. Keys are `gather.number.<id>.start` and `gather.number.<id>.now`:

| id | Label |
|---|---|
| `savings` | Savings |
| `debt` | Debt |
| `income` | Income in a normal month |
| `finished` | Things finished |
| `books` | Books finished |
| `sleep` | Sleep on a normal night |
| `exercise` | Days of exercise in a normal week |
| `fitness` | One fitness mark: a time, a weight, a count |
| `screen` | Phone screen time a day |

   Button: **Add a number**. Each one is an item of kind `number`: `{ name, start, now }`. Placeholder: *Something else you track*.
5. The last three questions. `gather.missed` shows the first answer above the box, headed *Before you looked, you wrote*.

| Key | Kind | Question | Help text |
|---|---|---|---|
| `gather.recall` | long, no follow-up | What was {past}? | Two minutes, nothing open, first things first. You’ll compare this with the evidence later. |
| `gather.wrong` | long | Which number would you have got wrong if you hadn’t looked? |   |
| `gather.missed` | long | What did the evidence show that your first answer left out? |   |
| `gather.relive` | long | Which month would you live again exactly as it was? Which one would you not? | What was in each of them? |

## 2. Ledger · `ledger` · looking back

*Lead:* Everything you were carrying this year on one page: a job, a course, people you look after, projects, promises. Paid, unpaid, half-started and still in your head.
*On the overview:* List everything you were carrying, and where your hours went. *You leave with:* What’s open, what’s finished, and which part of life got shortchanged.

1. **What you were carrying.** Help: *Hours are for a normal week. The last column is what it did to you, from −2 (drained) to +2 (fed).*
   Above the list: *Not sure what counts? Press one to add it, then make it yours.* Chips: A job, A business, School or a course, Children, Someone you look after, A home or land, A role in a community or place of worship, A side project, A health goal, An application or a move, A promise you made. Pressing one adds a row with that text as its name, selected, ready to type over.
   Each row is an item of kind `thing`:

| Field | Label | Choices |
|---|---|---|
| `name` | What | Placeholder: *What is it?* |
| `start` | Started | Not sure (`null`), Before {past} (`before`), January to December (`01` to `12`) |
| `end` | Ended | Still going (`null`), January to December |
| `state` | Where it stands | Running (`running`), Stalled (`stalled`), Still an idea (`idea`), Finished (`finished`), Stopped (`stopped`) |
| `hours` | Hours | A number, 0 to 168 |
| `feel` | Gave or took | −2 Drained me, −1 Took a bit, 0 Neither, +1 Gave a bit, +2 Fed me |
| `role` | What it was | Under **More** |
| `done` | What would done look like? | Under **More** |
| `waiting` | Who’s waiting on you for it? | Under **More** |
| `fate`, `fateHours`, `fateNote` | Filled in later, in Commit |   |

   Buttons: **Add something**, **More** / **Less**, **Remove from the list** (with Undo for 8 seconds). Below the list: `ledgerSentence`, then `yearHoursSentence` in small text.
2. Seven questions about the list.
3. **What mattered, and what got you.** Help: *Rate how much each part of life matters to you, then how much of you it got in {past}. Leave alone the ones that don’t apply.* Two sliders from 0 to 10 for each, **Matters to you** and **Got from you in {past}**, and the gap at the end of the row. A slider nobody has touched shows a hollow handle and a dash, and counts as empty. Keys are `ledger.area.<id>.matters` and `.got`: Family (`family`), Love (`love`), Friends (`friends`), Body (`body`), Rest (`rest`), Work (`work`), Money (`money`), Learning (`learning`), Faith or meaning (`faith`), Giving back (`giving`), Fun (`fun`). Below: *Widest gap: Rest. It matters 8 and got 3.*
4. Two questions about the gap. Once there is a widest gap, `ledger.gap` changes its own wording to *Rest matters 8 to you and got 3. What got the time instead?*

| Key | Kind | Question | Help text |
|---|---|---|---|
| `ledger.finished` | long | Look at the ones you finished. What did they have that the others didn’t? | A deadline, someone waiting, a smaller shape, money, a partner. |
| `ledger.starts` | long | What was going on just before you started each of the new ones? | Go by dates. Look for something that had turned slow, dull or stuck that week. |
| `ledger.relief` | long | Which two would you be relieved to have taken off you? |   |
| `ledger.talk` | long | Which one do you talk about more than you work on? |   |
| `ledger.busy` | long | Where were you busy without moving anything? | Name the weeks. |
| `ledger.spend` | long | What was the best money you spent this year, and the worst? What about hours? |   |
| `ledger.offlist` | long | What fed you this year that isn’t on the list? What drained you that isn’t on it? |   |
| `ledger.gap` | long | Look at the widest gap. What got the time instead? |   |
| `ledger.domino` | long | Which one area, if it went up two points, would pull the others up with it? |   |

## 3. Replays · `replays` · looking back

*Lead:* Pick three moments with a date: a meeting, a message, a night. “I got better at communicating” is a theme. “The call on 12 August” is a moment.
*On the overview:* Play back three moments slowly: a good one, a bad one and a decision. *You leave with:* Lessons you can point to, with dates on them.

Three moments, the same six fields each, then one question.

| Moment | Keys start with | Help text |
|---|---|---|
| **One that went well** | `replays.good.` |   |
| **One that went badly** | `replays.bad.` | Write this one about {name}, as if you were watching from across the room: “{name} walked in and…”. It’s easier to see clearly from there. |
| **One decision you keep going back to** | `replays.call.` | Judge the call by what you knew at the time. Judge the result separately. |

| Field | Kind | Label | Small text |
|---|---|---|---|
| `title` | line | The moment | What, where, when |
| `expect` | long | What did you expect to happen? |   |
| `happened` | long | What happened? | Only what a camera would have caught. |
| `knew` | long | What did you know at the time, and what were you guessing? |   |
| `diff` | long | What made the difference? |   |
| `next` | long | What will you do the same next time, and what will you do differently? |   |

The third moment also asks **So which was it?** (`replays.call.verdict`): *Good call, good result* (`gg`), *Good call, bad result* (`gb`), *Bad call, good result* (`bg`), *Bad call, bad result* (`bb`). One follow-up button for each moment, on `diff`.

| Key | Kind | Question | Help text |
|---|---|---|---|
| `replays.thread` | long | Read the three back. What shows up in more than one? |   |

## 4. Under the year · `under` · looking back

*Lead:* No scores here. Answer the ones that pull at you, skip the ones that don’t, and come back later for the ones you skipped on purpose.
*On the overview:* The questions that don’t fit on a CV. *You leave with:* What kept coming back, who to thank, what to put down.

1. **Five things that went right.** Help: *Small ones count. Then say what you did to make each one happen, because you did something.* Five pairs of lines, **What went right** and **Your part in it**: `under.win.1.what` and `under.win.1.part`, up to `under.win.5`.
2. Eleven questions, `most` to `older`.
3. **What else was part of your {past}?** Help: *Tick any that fit and a few more questions appear.* The ten sets in part 5. The ticks are one answer, `under.packs`, a list of set ids. Unticking hides the questions and keeps what was written.
4. **Written for you.** Help: *Claude wrote these from your own year, so nobody else would get them.* Items of kind `question`: `{ text, answer }`. Until there are any, show the button **Write me some questions** (BUILD_GUIDE, section 12).
5. `declare`, `thanks` (with **Copy it to send**), `title`.

| Key | Kind | Question | Help text |
|---|---|---|---|
| `under.most` | long | When were you most yourself this year? | Where were you, who was there, what were you doing? |
| `under.cv` | long | What are you proud of that would never go on a CV? |   |
| `under.cost` | long | Which lesson cost you the most? | Money, time, sleep, a friendship. |
| `under.pretend` | long | What did you pretend not to know? |   |
| `under.approval` | long | Whose approval were you working for? What did it cost you? |   |
| `under.yes` | long | What did you say yes to when you meant no? |   |
| `under.sad` | long | What ended, or never got to happen, that you haven’t let yourself be sad about? |   |
| `under.letdown` | long | Who did you let down? | What would you say to them, and when will you say it? |
| `under.angry` | long | What are you still angry about? | You don’t have to forgive anyone here. Say what it would take to put it down, if you want to. |
| `under.again` | long | What kept coming back all year, whatever you did? | A habit, a feeling, a kind of argument. Describe the last time: where you were, and what happened in the hour before. |
| `under.older` | long | What are you still doing because an older version of you needed it? |   |
| `under.declare` | long | What are you declaring finished, even though it isn’t? | Write it here and it’s off the list. |
| `under.thanks` | long, no follow-up | Who carried you this year? | Write to one of them here, then send it. |
| `under.title` | line | If {past} were a chapter, what would it be called? |   |

## 5. Questions for what happened that year

This is what makes the same review fit a student, a new parent and someone who lost their job. People tick what applies on the second welcome screen or in *Under the year*. Keys are `under.pack.<set>.<1 to 3>`. Show the set’s name in small text above each of its questions.

| Set | Shown as | Questions |
|---|---|---|
| `loss` | Someone died | 1. What do you want to remember about them from this year?<br>2. Who or what helped, and what do you wish people would stop saying?<br>3. Which days next year will be hard, and what would you like to do on them? *A birthday, a holiday, the date itself.* |
| `love` | Love began, changed or ended | 1. What did this year show you about how you love someone?<br>2. What did you stop asking for?<br>3. What do you want to be different a year from now, and which part of that is yours? |
| `child` | I’m raising a child | 1. Which moment with them do you want to keep exactly as it was?<br>2. When did you run out of patience, and what had that day been like?<br>3. What do you hope they remember about you from this year? |
| `care` | I looked after someone | 1. What did you give up to do it, and who knows that?<br>2. What could someone else do, even badly?<br>3. Who looks after you? |
| `study` | I was studying | 1. What did you learn that you’d have chosen to learn anyway?<br>2. Which week did you nearly stop, and what got you through it?<br>3. Who did you learn most from, in class or out of it? |
| `work` | Work changed | 1. Which day would you show someone to explain what you do well?<br>2. What did the change cost you that nobody sees?<br>3. What would you need to see by June to know you’re in the right place? |
| `move` | I moved | 1. What do you miss that you didn’t expect to miss?<br>2. Who do you know now that you didn’t know a year ago?<br>3. What would make the new place feel like yours? |
| `health` | Health got in the way | 1. What did your body need this year that it didn’t get?<br>2. Who turned up, and what did they do?<br>3. What would you tell someone in their first week of what you went through? |
| `money` | Money was tight | 1. Which month was the tightest, and what got you through it?<br>2. What did you say no to, and what did that cost you?<br>3. Who can you be honest with about money? |
| `faith` | Faith is a big part of my life | 1. When did you feel closest to it this year, and when furthest away?<br>2. What did you ask for, and what came instead?<br>3. If you lived what you believe on an ordinary Tuesday next year, what would someone see you do? |

## 6. Mirror · `mirror` · looking back

*Lead:* So far you’ve been the only witness. Bring in some others.
*On the overview:* What three people say about your year, and what shows up across everything you’ve written. *You leave with:* A view of you that isn’t yours.

1. **What three people said.** Help: *Before you open each reply, guess what it says. The distance between the guess and the reply is the useful part.* Three people, `mirror.1` to `mirror.3`, each with:

| Key | Kind | Label |
|---|---|---|
| `mirror.1.name` | line | Who they are: *The first person*, *The second person*, *The third person* |
| `mirror.1.guess` | long | What you think they’ll say |
| `mirror.1.said` | long | What they said (only when they answered some other way; replies through a link live in `witnesses`) |
| `mirror.1.gap` | long | What surprised you |

   BUILD_GUIDE, section 13.4, covers the links. A reply stays shut until the guess is written. Until Milestone 5 there are no links, so show all four boxes, the way the prototype does, with **Copy the message to send** above them.
2. **The people around you.** Help: *Who sharpens you, who needs more of you, who you need some distance from.* Items of kind `person`: `{ name, more, why }`, where `more` is **More** (`more`), **Same** (`same`) or **Less** (`less`) and `why` has the placeholder *What for*. Button: **Add a person**.
3. One question, `room`.
4. **A second reader.** Help: *Claude reads everything you’ve written so far and tells you what repeats, what disagrees and what’s missing. It’s one reader’s view, and it can be wrong. Do this last.* Button: **Read everything I’ve written**, then **Read it again**. The reply is kept as `mirror.reading`.
5. `right`, shown once there is a reading.

| Key | Kind | Question | Help text |
|---|---|---|---|
| `mirror.room` | long | Which room were you not in this year that you want to be in next year? | What would you bring to it? |
| `mirror.right` | long | What did that reading get right? What did it get wrong? | You’re the authority here. A wrong guess about you is useful too. |

## 7. Three {next}s · `paths` · looking ahead

*Lead:* Before you choose, spend a page inside each one. Describe an ordinary Tuesday, because ordinary Tuesdays are most of what you’d be signing up for.
*On the overview:* Live in three versions of next year on paper before you pick one. *You leave with:* One sentence that says what {next} is for.

1. **Three different years.** Help: *Make them real alternatives: three lives, not one life at three sizes.* Three columns, stacked on a phone. Keys start `paths.1.`, `paths.2.`, `paths.3.`:

| Field | Kind | Label | Small text |
|---|---|---|---|
| `title` | line | Placeholder: *Name this year* |   |
| `line` | long | Placeholder: *In a line* |   |
| `tuesday` | long | An ordinary Tuesday in October {next} | From waking up to going to bed |
| `give` | long | What you’d have to give up |   |
| `must` | long | What would have to be true first |   |
| `deadline` | long | The first real deadline |   |
| `test` | long | A test you could run in January | Small enough for a weekend: a call with someone living it, one application, one trial day |
| `have` | slider, 0 to 10 | I have what it takes: time, money, skills, people |   |
| `want` | slider, 0 to 10 | I want it |   |
| `believe` | slider, 0 to 10 | I believe I’d pull it off |   |
| `fits` | slider, 0 to 10 | It fits who I am |   |

2. **Side by side.** The four ratings as bars, one column for each year. The highest in each row is ember, unless there’s a tie. With nothing rated: *Set the sliders above and the three years line up here.*
3. Six questions.

| Key | Kind | Question | Help text |
|---|---|---|---|
| `paths.lean` | long | Read the three Tuesdays again. Which one made you lean in? Which one made you tired? |   |
| `paths.nobody` | long | If nobody would ever find out which one you chose, which would you choose? |   |
| `paths.free` | long | If money were handled and nobody were watching, what would you do with {next}? |   |
| `paths.together` | long | Which of these can live in the same year, and which can’t? |   |
| `paths.mainly` | line | In one sentence, what is {next} mainly for? |   |
| `paths.out` | long | What does that sentence rule out? |   |

## 8. Commit · `commit` · looking ahead

*Lead:* A plan is a claim about your week. Check it against the hours before you fall in love with it.
*On the overview:* Fit the plan to your real week, then try to break it. *You leave with:* Up to three goals, a rule for new ideas, and forecasts you’ll be scored on.

1. **Life first.** Help: *There are 168 hours in a week. Take out what you need to stay a person, and see what’s left.* Above it, if `paths.mainly` is filled in, that sentence, headed *You said {next} is mainly for*.

| Key | Label |
|---|---|
| `commit.week.sleep` | Sleep, hours a night |
| `commit.week.living` | Meals, chores, getting around, hours a day |
| `commit.week.people` | People you love, hours a week |
| `commit.week.body` | Your body, hours a week |
| `commit.week.rest` | Rest and doing nothing, hours a week |

   Then: *That leaves 45 hours a week for all work and everything you carry, paid or not.* If it’s below zero: *That’s 3 hours more than a week has. Something in this row is too high.*
2. **What happens to each thing.** Help: *Everything still open in your Ledger. Keeping something costs hours, so say how many. Parking isn’t quitting: name what would bring it back.* One row for each open thing, with its {past} hours and what it did to them in small text. Saved on the `thing` itself:

| `fate` | Button | What it asks for next |
|---|---|---|
| `keep` | Keep | **Hours a week** → `fateHours` |
| `park` | Park | *Look at it again when…* → `fateNote` |
| `hand` | Hand over | *Who takes it, and by when?* → `fateNote` |
| `end` | End | *Who needs to be told?* → `fateNote` |

   A bar sticks to the bottom of the screen while this section is on it: `planSentence`, the hours used against the hours there are, and a mark at four fifths. If the Ledger is empty: *Nothing here yet. List what you’re carrying in Ledger first.*
3. **Up to three goals.** Help: *One is allowed. Three is the limit.* Start with one, and **Add a goal** shows the next. Keys start `commit.goal.1.`, up to 3:

| Field | Label | Small text |
|---|---|---|
| `goal` | I will… |   |
| `proof` | I’ll know it’s done because… | Something another person could check |
| `own` | I want this because… | Would you still want it if nobody knew? |
| `weekly` | Every week I will… | The part you control |
| `first` | The first step is… | And the day in January you’ll do it |
| `q1` | What’s true by the end of… March |   |
| `q2` | … June |   |
| `q3` | … September |   |
| `q4` | … December |   |
| `block` | What will most likely get in the way |   |
| `then` | When that happens, I will… |   |
| `stop` | I’ll stop or change course if… | A date and a number |

   If `isAvoiding` is true for a goal, show this under it in the accent colour, and never block on it: *This is phrased as something to avoid. Goals phrased as something to do held up better over a year, 58.9% against 47.1%. What would you be doing instead?*
4. **Three habits.** `commit.habit.keep` *One to keep*, `commit.habit.start` *One to start*, `commit.habit.stop` *One to stop, and what you’ll do in its place*.
5. `trade`, then `rule`, which shows *You started 9 things in {past} and finished 3 of them*, headed *From your Ledger*. Then `badly`, which shows `under.again`, headed *You said this kept coming back in {past}*. Then `sign`.
6. **Have Claude argue against it.** Help: *It reads your plan, your hours and how {past} went, then makes the case that this won’t work.* Button: **Argue against my plan**, then **Argue again**. Kept as `commit.argument`. `changing` appears once there is one.
7. **Forecasts.** Help: *Say how likely each one is. Next December you’ll mark which ones happened and find out how well you know yourself.* Items of kind `forecast`: `{ text, chance, outcome }`, with `chance` a slider from 0 to 100 in steps of 5. Placeholder: *By this date, this will have happened*. Button: **Add a forecast**. Below: *By your own numbers, about 3.1 of these 5 will happen. For comparison, you finished 3 of the 9 things you started in {past}.* Leave out the second sentence if they started fewer than 3 things.
8. `letter`, `line`, `witness`.

| Key | Kind | Question | Help text |
|---|---|---|---|
| `commit.trade` | long | What will you not trade for any of this? | Sleep, a Sunday, a person, your word. |
| `commit.rule` | long | What has to be true before you start anything new in {next}? | One in, one out. Or: it waits on a list for 14 days first. Write a rule you’d actually keep. |
| `commit.badly` | long | It’s 31 December {next} and it went badly. What happened? | Write it as history, in the past tense, with months in it. |
| `commit.sign` | long | What was the first sign? What will you do when you see it? |   |
| `commit.changing` | long | What are you changing because of that? |   |
| `commit.letter` | long, no follow-up | Write to yourself on 31 December {next}. | Tell them what you’re afraid of tonight, what you hope they held on to, and what you want them to forgive. |
| `commit.line` | line | One line to carry | Something you could say out loud when you’re about to say yes to the wrong thing. |
| `commit.witness` | line | Who will ask you about this in March? | Name one person, then tell them. |

## 9. One page · `one-page` · looking ahead

*Lead:* Put together from your own answers. Read it before you say yes to anything.

Nothing is typed here. In order: `paths.mainly` as the largest text on the site, `commit.line` under it in the accent colour, the goals in columns (goal, **First step**, **Every week**, **Done when**, **Stop or change if**), then a two-column list that skips empty rows: Keeping (with hours), Parked, Handing over, Ending, Before starting anything new, Not for trade, The first sign it’s slipping, A habit to keep, A habit to start, A habit to stop, Who’s asking in March, What {past} was called. If there’s nothing yet: *This fills itself in as you work through Three {next}s and Commit.*

Below: **Take it with you.** *The Word file has every question and answer. Anything you haven’t answered gets blank lines, so it also works as a printed workbook.* Buttons: **Download as Word**, **Print this page**, **Copy everything as text**.
