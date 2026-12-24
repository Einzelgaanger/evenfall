# Build guide: an evening app for iPhone, Android and the web

A private app that people open once a day, in the evening, for about three minutes. The days add up to a week, a month, a quarter and a year, and each of those has its own review that **unlocks when its time is up**. Everything they write feeds one set of dashboards, a goals page, and an end-of-year Wrap.

*Evenfall* is a working name. It lives in one file (`packages/core/src/content.ts`), so changing it takes a minute.

**Contents**

| | |
|---|---|
| **For you** | 0 Start here |
| **What it is** | 1 What we're building · 2 What the studies say · 3 Rules · 4 What's in the folder |
| **How it works** | 5 When things open · 6 The reviews, step by step · 7 The pages · 8 Look and feel |
| **Underneath** | 9 Data and sync · 10 Accounts, reminders, leaving · 11 The website · 12 Claude · 13 The yearly review |
| **Getting it out** | 14 Privacy, support, the law · 15 The stores · 16 Build order, with prompts · 17 Tests · 18 Before you launch |
| **Reference** | 19 If you started with the first guide · 20 Where the facts came from |

---

## 0. Start here (you, not Cursor)

**The folder already runs.** Unzip it, and tonight you can close your first evening on your own phone. The daily review, reminders, unlock times, goal maths, the sky picture, saving on the phone, the database and the sync are written, and most of it is tested. Cursor's job is to build the rest on top of it, page by page.

**How to begin**

1. Unzip `evening-app` and open the folder in Cursor.
2. In Cursor's terminal, with Node 24: `npm install`, then `npm run app`. Press `w` for the browser, or scan the code with Expo Go on your phone. `README.md` has the details for each phone.
3. Press **Look around first** to see the made-up year, then start your own.
4. Open `docs/prototype-app.html` in a browser. That's the finished design, with every page and every review working on a made-up year. The box at the top jumps to different evenings, so you can see each one unlock.
5. Run `git init`, commit, and paste the prompt for Milestone 1 from section 16. When it's done, look at it, commit, and start a **new chat** for the next one.

**What to share, and when**

| | Who can use it | After |
|---|---|---|
| Your own phone | You | Tonight |
| **The 2026 review**, `/2026.html` on the website | Anyone with the link. No sign-in, and what they type stays in their own browser | Tonight, once the website is online |
| The app, as a website | Anyone with the link, on any phone or laptop. It keeps everything in their browser until there are accounts | Milestones 1 and 2 |
| The same, with accounts | The same people, now backed up and on two devices | Milestone 3 |
| TestFlight and Google Play testing | Friends and family you invite, as a real app with reminders | Milestone 4 |
| App Store and Google Play | Everyone | Milestone 8 |

**The yearly review can't wait for the app,** because people do it between Christmas and the end of January, and Cursor builds it last. So there's a finished one-page version in `apps/site/public/2026.html`. It saves as people type, makes the one-page plan and a Word file, and can save a copy to open on another device.

**To put the website online:** push the folder to a private GitHub repository, import it into Vercel, and set the root directory to `apps/site`. It needs no settings until Milestone 3. The build passes here but hasn't been tried on Vercel, so if it stops, paste the log into Cursor.

**Use the address you're going to keep.** Until there are accounts, what people write belongs to that web address on that phone. Change the address and it stays behind.

Share the website before the stores. It's the same app, it needs nobody's approval, and you'll learn more from ten people using it for two weeks than from any more planning.

### Things only you can do

Start the first three now. They take days or weeks of waiting, whatever Cursor does.

| What | Why | Cost | Needed for |
|---|---|---|---|
| **Join the Apple Developer Program** | Nothing goes on other people's iPhones without it | $99 a year | Milestone 4 |
| **Open a Google Play developer account** | A new *personal* account must run a closed test with 12 people for 14 days in a row before it can publish. An *organisation* account skips that, but needs a D-U-N-S number for a registered business, which takes time to get | $25 once | Milestone 4 |
| **Find 12 people with Android phones** who'll keep the app installed for two weeks | That test. Ask 15, because some will drop out | | Milestone 4 |
| Choose the name | Search both stores and a trademark register first. Then change it in `content.ts` and `app.json` | | Milestone 3 |
| Buy a domain | What people write is tied to the address, sign-in codes have to come from it, and both stores need a privacy page on it | About $12 a year | Before you share anything |
| Create a Supabase project | Accounts and backups. Pick a region close to your people. You can't change it later | Free to start | Milestone 3 |
| Create a Resend account and connect it to Supabase | Supabase's own mailer only writes to your own team | Free to start | Milestone 3 |
| Make `DATA_KEY_V1` and keep a copy in your password manager | It unlocks everything people write. Lose it and it's all gone | | Milestone 3 |
| Ring the numbers in `support.ts` | They'll be shown to people on a bad day, so they have to be right | | Milestone 3 |
| Create an Expo account | Builds the phone apps in the cloud, so you don't need a Mac | Free to start | Milestone 4 |
| Create an Anthropic API key with a monthly limit on it | The optional readings | Section 12 | Milestone 6 |

### One decision before Milestone 3: could you read what they write?

People will write about money, health and other people you both know. Some of it may be about you.

This guide scrambles every record with a key that lives on your server. Anyone who opens the database sees nonsense, and can't even tell which day a row belongs to. But you hold the key, so you *could* read it if you set out to, and the privacy page says so plainly.

The stricter choice is a passphrase only that person knows. Then nobody else can ever read it, but if they forget the passphrase and lose the phone, it's gone for good, and Claude and the website stop being simple. This guide takes the first. If you want the second, tell Cursor before Milestone 3, because it changes sections 9 to 13.

### What it costs to run

| | Free plan gives you | Watch for |
|---|---|---|
| Expo | 15 Android and 15 iPhone builds a month, and instant updates for 1,000 people | Small fixes go out as updates, so you won't need many builds. Starter is $19 a month |
| Vercel | The website, and one daily job | Free is for personal, non-commercial use only |
| Supabase | 500 MB, 50,000 people a month | One person's year is about 0.3 MB. No backups on the free plan, and quiet projects get paused. Pro is $25 a month and backs up daily. **Move to it before people have months of evenings in there** |
| Resend | 3,000 emails a month, 100 a day | Every sign-in is one email |
| Claude | Nothing free | Roughly $2 a year for someone who uses every reading. Section 12 has the working, and caps the month |

---

## 1. What we're building

**One habit, five sizes.**

| | Opens | Takes | What it's for |
|---|---|---|---|
| **The day** | Every evening | 3 minutes | How it felt, what got done, one line worth keeping, tomorrow's three |
| **The week** | Its last evening, Sunday unless they change it | 10 | See the seven days together, keep one line, set up to three goals |
| **The month** | Its last evening | 15 | Name it, rate ten parts of life, update the numbers, keep, stop, start |
| **The quarter** | The last evening of March, June and September | 40 | Goals against pace, one decision taken apart, forecasts settled, things ended on purpose |
| **The year** | 26 December to 31 January | Seven sittings | The full review, already half filled in from the evenings |
| **The Wrap** | 31 December | 3 | The whole year as fourteen cards, and a picture to share |

**It all runs on the same data.** The day's lines go to the week, which keeps one. The month chooses from those, and the Wrap from the months'. A run ticked on Tuesday moves the week's three and the month's twelve, and it's counted under the year's half marathon. Nobody types anything twice.

**What makes it different from a diary or a habit tracker**

1. **It opens and it closes.** There's nothing to do until evening. That's what makes it a small event instead of one more app asking for attention.
2. **Goals and feelings are in one place.** So it can say *your better days had a run in them*, and know whether that's true.
3. **It's honest about numbers.** It says nothing until there's enough to go on, and it says what goes together, never what causes what.
4. **Missing an evening costs nothing.** Two a week are spare. Milestones only ever get added.
5. **It's theirs.** It works with no account and no signal, it's locked with a face or a fingerprint, and they can take it all away in one press.

**Words we use, everywhere**

| Say | Mean | Never say |
|---|---|---|
| Close the day | Finish the evening review | Log, check in, submit |
| The three | The three things chosen the night before | Tasks, to-dos |
| Marks | Things they want to do most weeks | Habits, streaks |
| Things | What they're carrying: a job, a course, a parent | Projects, areas |
| Kept | A week with five or more evenings closed | Perfect week, streak |
| Milestones | What's been reached | Badges, points, levels |
| Let go | Dropped on purpose | Failed, abandoned |

---

## 2. What the studies say, and what it changed

This is why the app is shaped the way it is. If Cursor or anyone else suggests changing one of these, check here first.

| What was found | What we do |
|---|---|
| Trainees who spent the last 15 minutes of the day writing about what they'd learned did 22.8% better on the final test than those who kept working. [Di Stefano and others](https://papers.ssrn.com/abstract=2414478) | A short review at the end of the day, not in the morning |
| Fifteen days after people install a mental-health app, the median one has kept 3.9% of them. By day 30 it's 3.3%, or 6.1% for trackers. [Baumel and others, 2019](https://www.jmir.org/2019/9/e14567/) | The first evening has to be worth it by itself. Three minutes, one question on a screen, and a picture that changes at the end |
| Pushing people with notifications made them 3.9% more likely to open an app in the next 24 hours, and it wore off. [Bidargaddi and others, 2018](https://mhealth.jmir.org/2018/11/e10123/) | One a day at most. If they stop opening the app, the nudges thin out and stop. The weekly review has to earn its place without them |
| Showing people a broken streak makes them do less. It's worse when they blame themselves, and better when it can be repaired. [Silverman and Barasch, 2023](https://doi.org/10.1093/jcr/ucac029) | No daily streak anywhere. No broken-anything on screen |
| Step goals with a couple of emergency days off got up to 20% more steps than goals without them. Sharif and Shu, *Nudging Persistence After Failure Through Emergency Reserves* | A week is kept with five evenings out of seven. The app says how many are left to spare |
| At bedtime, writing a to-do list for the next few days helped people fall asleep faster than writing about what they'd done. Scullin and others, 2018 | The evening ends on tomorrow's three. Reminders default to 8:30pm, well before bed |
| Counting blessings once a week lifted people's mood. Three times a week didn't. Lyubomirsky and others, 2005 | The nightly question changes. The grateful one comes up once a week and no more |
| Being prompted to track progress helped people reach goals across 138 studies, more so when it was written down. [Harkin and others, 2016](https://www.apa.org/news/press/releases/2015/10/progress-goals) | A goals page where the line on every bar is where you'd need to be today |
| Asking 9,000 students to plan their week, once, did nothing for their grades. [Oreopoulos and others](https://www.nber.org/papers/w25036) | Weekly goals are looked at every day and settled a week later. A plan nobody returns to is decoration |
| New habits took between 18 and 254 days to stick, 66 on average. Lally and others, 2010 | Never say *21 days*. Marks are counted by the week, for as long as they want |
| People start things at the beginning of a week, a month or a year. Dai, Milkman and Riis, 2014 | Every longer review ends by setting the next one's goals |
| Across eight trials with people who had depression or bipolar disorder, tracking mood neither helped nor harmed symptoms. [JMIR Mental Health, 2026](https://mental.jmir.org/2026/1/e84020) | Never claim that it improves mood. Let people hide the feeling score altogether |

**What nobody has shown** is that this exact mix works. Say so on the website, and find out from your own people.

### The one thing we simulated

An app like this could look at a year of evenings and announce *you feel better when you run*. Most of the time, simple versions of that are wrong. We made up 600 people whose days had nothing to do with twelve things they tracked, and counted how many would have been told something false:

| Evenings | Showing any difference of 0.4 or more | A standard t-test | `patterns()` in this folder |
|---|---|---|---|
| 90 | 78% | 70% | 0.7% |
| 180 | 44% | 73% | 4.7% |
| 365 | 13% | 85% | 2.0% |

The price is patience. A strong real effect shows up for 9 people in 100 after three months, 86 after six, and 96 after a year. So the page says *Nothing stands out yet. That's a real answer*, and that's better than guessing. `npm run sim -w @app/core` runs it again.

---

## 3. Rules for every change

They're in `AGENTS.md` at the top of the folder, and Cursor reads that file in every chat. The three that matter most:

- **Numbers and dates come from `packages/core`.** Never write a second version inside a component.
- **What people write never goes anywhere it isn't needed:** not a log, a notification, a web address or an error report.
- **It works with no signal and no account.** Pages read from the phone and never wait for the network.

`apps/app/AGENTS.md` comes from Expo and says how to search their docs. Leave it as it is. Next.js writes one of its own into `apps/site` the first time the website runs. Commit that too.

---

## 4. What's in the folder

```
evening-app/
  AGENTS.md                     the rules
  docs/
    BUILD_GUIDE.md              this file
    prototype-app.html          the finished design, working, on a made-up year
    YEAR_FORM.md                the yearly review, word for word
    prototype-year.html         the yearly review, working
  packages/core/                every date, number, word and shape. No React in here
  apps/app/                     the app: iPhone, Android and the web, from one set of files
  apps/site/                    the website, and everything that runs on a server
```

### 4.1 `packages/core`, finished and tested

| File | What it does |
|---|---|
| `types.ts` | The shape of a day, a goal, a mark and everything else |
| `schedule.ts` | When each review opens and closes, which one takes another's place, and the list of reminders |
| `goals.ts` | Progress, pace, where it's heading, and passing one tick up from week to year |
| `stats.ts` | Averages, evenings kept, marks by the week, weekdays, and the pattern finder |
| `factors.ts` | What the pattern finder looks at, built from this person's own list |
| `digest.ts` | Any stretch of days summed up, compared with the same number of days before it, and the sentence at the top of Progress |
| `questions.ts` | Tonight's question, and the check for a heavy couple of weeks |
| `milestones.ts` | What's been reached and what's nearest |
| `wrap.ts` | The cards of the Wrap, and which ones are safe to share |
| `year.ts` | What the evenings already know, ready for the yearly review |
| `draw.ts` | The geometry of the sky, the lines and the columns. Components only turn it into SVG |
| `content.ts` | Every word of the daily, weekly, monthly and quarterly reviews, and the notifications |
| `support.ts` | People who pick up the phone |
| `sync.ts` | Working offline, merging two devices, and the sync loop |
| `writing.ts` | Exactly what gets sent to Claude for a week, a month or a quarter |
| `sample.ts` | Zawadi's made-up year: 276 evenings, 117 lines, 181 goals |
| `yearly/` | The ledger, hours, forecasts and half-circle picture for the yearly review |

### 4.2 `apps/app`, started

| Works now | Still to build |
|---|---|
| Fonts, both looks, tabs at the bottom on a phone and on the left on a wide screen | The rest of Progress (7.3), Goals (7.2) and Reviews (7.4) |
| The first evening, five screens | You and settings (7.7) |
| Today, with the dial, the three, marks, the jot box and what opens next | Today on a wide screen, and *A month ago* |
| **Closing a day, all seven steps**, saved on the phone, and picked up again if they leave halfway | The week, month and quarter (6.2 to 6.4) |
| The sky, readable by touch | The other charts (8.6) |
| Reminders planned on the phone | Accounts, sync, lock, leaving (9 and 10) |
| The made-up year, in **Look around first** | The Wrap (7.6), Claude (12), the yearly review (13) |
| The support page, and the quiet card after a heavy couple of weeks | |

Files with work left start with a comment that says `STARTER` and points here.

### 4.3 `apps/site`, started

Works now: a holding page, the app at `/app`, the 2026 review at `/2026.html`, the database, scrambling, `POST /api/sync` and the request to Claude. Still to build: sections 10 to 13.

### 4.4 Versions

| | Version | Why |
|---|---|---|
| Expo SDK | 58, with React Native 0.88.2 and React 19.3.0 | Current. **SDK 59 went into beta on 16 December 2026**, so it'll probably be out in January. Stay on 58 until Milestone 4 is done, then upgrade in a chat of its own, following Expo's guide |
| Expo Router | 58 | Its tab bar changed: `navigateToTab(route.key)`, not `navigation.navigate(name)` |
| Next.js | 16.5.3 | Never below 16.5.2, which fixed a security hole. If a new project is made with `create-next-app`, delete `cacheComponents` and `partialPrefetching` from its settings, or pages that read cookies won't build |
| TypeScript | 6.0 | What Expo 58 picks |
| React | One copy, 19.3.0, for both apps | Two copies break the app in confusing ways. Keep both `package.json` files on the same number |

Install Expo packages with `npx expo install <name>` inside `apps/app`. It picks the version that fits the SDK.

---
## 5. When things open

All of this is in `schedule.ts`, with tests. This section is so you understand it, not so it gets written again.

### 5.1 The rule

Each review opens in the evening of its last day and stays open **until the next one of its kind opens**.

| | Opens | Closes |
|---|---|---|
| Tuesday | Tuesday at 6 pm | Wednesday at 6 pm |
| The week to Sunday | Sunday at 6 pm | The next Sunday at 6 pm |
| January | 31 January at 6 pm | 28 February at 6 pm |
| January to March | 31 March at 6 pm | 30 June at 6 pm |
| The year | 26 December at 6 pm | The end of 31 January |
| The Wrap | 31 December at 6 pm | Never |

- **6 pm** is the default. They can choose any half hour from 3 pm to 11 pm. The reminder comes later, at 8:30 pm unless they change it.
- **It goes by the clock on their phone.** Fly from Nairobi to London and the evening still opens at 6 pm where they are. No time zones are stored with a day. It's just *2027-01-12*.
- **After midnight it's still last night**, until 5 am. Someone closing Tuesday at 1 am on Wednesday is closing Tuesday.
- **Locked means locked.** Opening a review early shows when it opens and what it holds so far. There's no way round it, because the waiting is part of it.

### 5.2 One long review an evening

Sometimes two would open together. The bigger one takes the smaller one with it, so nobody faces two on one night:

- 31 January 2027 is a Sunday. The month opens. The week doesn't.
- 31 March: the quarter opens, and it always includes March.
- 31 December: the year has December and the last quarter.

When that happens the bigger review adds the smaller one's own steps: the quarter asks for March's line, name and areas, then ends with *And April, up to three*. `folds()` says which. The day itself always opens, and always comes first.

### 5.3 What people can do late

| | |
|---|---|
| **Missed the evening** | It's open until 6 pm the next day. Today says *Monday isn't closed. You have until 6 pm* |
| **Missed it altogether** | It stays blank in the pictures. From the calendar they can still tick the three, tick marks and add a line, but not how it felt or how they slept: nobody remembers last Tuesday's mood, and a guess would spoil the averages |
| **Change a day they closed** | Any time, from the calendar. Everything recalculates |
| **Missed a week, a month or a quarter** | It closes. The numbers are still in Progress, because those come from the days |
| **Joined halfway through** | Anything that ended before they joined counts as finished, so nobody starts out behind |

### 5.4 The kept week

Aim for every evening, with **two a week to spare**. Five out of seven keeps the week. Today shows it under the seven suns: *4 closed this week, 1 to spare* and *5 weeks kept in a row*. When a run of weeks ends, that second line just isn't there. Nothing announces it.

### 5.5 Reminders

The phone plans them itself, with no server. Every time the app opens or a review is closed, `reminders()` works out the next hundred days and the app replaces the old plan with the new one.

- **One an evening at most.** On the evening a longer review opens, it says that instead: *Your week is open*.
- **They thin out if someone stops coming:** the next seven evenings, then the 10th, 14th, 21st and 28th, then nothing but the month and the quarter. Opening the app once starts it again.
- **They never say anything about the person,** because they show on a locked phone. The words are `NUDGE` in `content.ts`.
- **Ask permission after the first evening is closed**, when it's clear what they're for. Never on first launch.
- Android 14 and later deliver these within a few minutes of the time, not on the second. That's fine here. Don't ask for exact alarms.
- Pressing one opens that review.

---

## 6. The reviews, step by step

Every question, label and placeholder is in `content.ts`. This section says how each step behaves and what it writes.

**What they all share**

- One thing on a screen, full height, no tabs. **Back** at the top left, one main button at the bottom.
- At the top, a small half circle. **The sun moves along it as they go and reaches the horizon at the last step**, and the background gets a little darker each time. That's the progress bar.
- Everything can be skipped except how the day felt.
- What they've typed is kept as they go. If they leave halfway, it's there when they come back.
- Longer reviews have **Later** at the top right: *It stays open. Come back when you like.*
- *Need to talk to someone?* is at the foot of every step of the longer ones, and under **Drained** in the evening.
- It ends on a closing screen with the sky, today's new ray in it, and any milestone reached tonight. Not confetti.

### 6.1 The evening, seven steps

| Step | What's on it | Good to know | Writes |
|---|---|---|---|
| `feel` | Five suns, from under the horizon to high above it. Then **Slept last night**, up and down in quarter hours | The only step you can't skip. Sleep starts as a dash, and the first press gives 7 hours | `feel` −2 to 2, `sleep` in hours |
| `three` | Last night's three, each with **Done**, **Partly**, **Not today**, **Tomorrow** | Left out if nothing was planned. Anything not marked counts as not today. Ones they ticked during the day come in as done | `three[].state` |
| `marks` | A row for each mark, with *2 of 3 this week* | Left out if they have none | `marks` |
| `got` | What got the day, up to three, from the things they're carrying. Then who was in it | Both have a way to add a new one without leaving | `things`, `people` |
| `line` | *One thing worth remembering* | Filled in already if they jotted something down during the day | `line` |
| `ask` | Tonight's question, from `ask()` | **Ask me something else** and **Don't ask this again** | `asked` |
| `tomorrow` | Three lines. Under each, the week's goals as chips, so they can say what it's part of | Anything they moved is at the bottom of the list already. The first line's placeholder is *The one that matters* | Tomorrow's `three` |

Closing it ticks goals too. If a finished thing was part of *Run three times*, that goal goes up by one, and so does the month's *Twelve runs* above it. `recordThree()` does this, and it's the only thing that should. Each one counts under its own id, so ticking it at lunch and again in the evening, or on two phones, still counts once, and taking the tick away takes it off the goal.

**Tonight's question** is one of 28 general ones or a few kept for particular evenings, chosen by rules and not by AI. In order: they've been away three evenings or more, the same thing has been moved twice, the day was *Alive*, the day was *Drained*, it's the last evening of the week (the grateful one), a goal has slipped behind, something they carry hasn't had a day in three weeks, someone they wanted more time with hasn't come up, it's the first of the month. Otherwise, whichever general question they've gone longest without, so none repeats until the rest have been asked.

### 6.2 The week, seven steps

| Step | What's on it | Writes to the week |
|---|---|---|
| `look` | The sky for seven days, their best day's line, and four numbers beside last week's | |
| `star` | The week's lines, with how each day felt. Choose one to keep. Left out if there are none | `star` |
| `goals` | Each goal as it ended up. Unfinished ones get **It's done**, **Carry it on** and **Let it go** | Carried goals are copied to next week |
| `see` | *What do you notice?* with the best and hardest days named above the box | `see` |
| `block` | *What got in the way*, then *If it happens again, I'll* | `block`, `then` |
| `energy` | What gave, and what took | `gave`, `took` |
| `next` | Up to three goals (6.5) | New week goals |

### 6.3 The month, nine steps

| Step | What's on it | Writes to the month |
|---|---|---|
| `look` | The sky for the month, four numbers beside last month's, and the two strongest patterns | |
| `star` | The lines kept from each week. Choose the month | `star` |
| `name` | That line, and a box: *Two or three words* | `name` |
| `matters` | Ten parts of life, 0 to 10. **Only the first time**, or when they press **Change how much they matter** | `areas[].matters` |
| `areas` | The same ten: how much of them each one got. A ring on each slider shows how much it matters | `areas[].got` |
| `numbers` | A box for each number goal and watched number, with the last reading as the placeholder. Left empty, nothing is saved | Adds to each `log` |
| `goals` | As in the week | |
| `keep` | Keep, stop, start | `keep`, `stop`, `start` |
| `next` | Up to three goals, each part of one of the quarter's | New month goals |

### 6.4 The quarter, twelve steps

`look` (three months, with their names and kept lines) · then the last month's own `star`, `name`, `areas` and `numbers` · `goals` · `forecasts` (each one that's due: **It happened**, **It didn't**, **Not yet**, which moves it to the next quarter) · `replay` and `replay2` (one decision: what they expected, what happened, what they knew, what made the difference, what changes) · `things` (everything they're carrying, with how many days it got: **Keep**, **Pause**, **Hand over**, **End it**) · `moved` (what moved, what got the time instead, what they'll drop) · `next` (up to three goals, and one new forecast with how likely it is).

Closing it writes both the quarter and its last month. Ending or handing over a thing gives it an end date, and it counts as finished, not failed.

### 6.5 Setting a goal

The same small form everywhere: in the reviews, and on the Goals page.

1. **The goal**, in their words.
2. **How you'll know:** *Done or not*, *So many times* (how many), or *Reach a number* (from, to, and a unit). Only shown once there's something in the first box.
3. **Part of:** a goal one level up, or nothing bigger. Left out if there isn't one.

**Three at each level at once.** When there are three, the form says *Three at a time. Finish one or let one go to add another.* A goal written as something to avoid gets one line under it, from `yearly.isAvoiding`: *This is phrased as something to avoid. What would you be doing instead?* It's a hint. Never block on it.

---

## 7. The pages

Four tabs: **Today**, **Goals**, **Progress**, **Reviews**. Everything else opens over them. Open `prototype-app.html` beside this section and use both sizes.

### 7.1 Today

```
 PHONE                                 WIDE
 Tuesday 8 September           (Z)     +--------+---------------------+---------------------+
        . - ~ ~ - .                    | Today  |                     | Today's three       |
     .   Your evening   .              | Goals  |      the dial       |  o  Tuesday run     |
   .       is open        .            | Prog.  |                     |  o  Plan Friday     |
  .   About three minutes   * sun      | Rev.   |   M T W T F S S     |  o  Walk home       |
 ------------------------------        |        |                     +---------------------+
  M    T    W    T    F    S    S      |        |  1 closed, 2 spare  | Marks               |
  1 closed this week, 2 to spare       | (Z)    |  [ Close the day ]  | Jot, This week,     |
 [        Close the day         ]      |        |                     | Opening next ...    |
 Today's three                         +--------+---------------------+---------------------+
```

**The dial** is the one thing people should remember. By day it's pale pink, the sun is somewhere on its arc, and it says *Opens at 6 pm. In 4 h 40 min.* When the evening opens it turns to dusk and the sun sits on the horizon with a glow. When they close the day the sun is gone, and it says *Tuesday closed*. Nothing on this page needs a number to explain it.

Below it, in order: the button, any longer review that's open, a card after a heavy couple of weeks (14.3), **the three** (tick them as they happen), **marks**, **Anything you'd hate to lose by tonight?** (goes into tonight's line), **this week's goals**, **what opens next**, and **A year ago** or **A month ago**: a line from the same date, never a bad day's.

### 7.2 Goals

Daylight, because it looks ahead. The lead line explains the only thing that needs explaining: *Up to three at each level. The line on a bar is where you'd need to be today.*

**On a phone:** a strip with *Today, Week, Month, Quarter, Year*, a thin bar showing how much of that time has gone, then the goals, then how last time ended.

**On a wide screen:** all five side by side, biggest on the left. Pointing at a goal lights up everything above and below it that it's connected to, and dims the rest. This is where someone sees that Tuesday's run is part of the half marathon.

**Each goal shows** its name, the amount (*4 of 12*), a bar, where it stands, where it's heading (*At this rate, 15*), what it's part of, and one button: **Add one**, **Mark it done** or **Update the number**.

| Stands at | Means | The little sun |
|---|---|---|
| Ahead | At least one step past where it needs to be | Above the line |
| On pace | Within a step either way | On the line |
| Behind | A whole step short. *0 of 3* on a Tuesday isn't behind yet | Below the line |
| Done, Let go, Didn't happen | It's over | Ticked, empty, below |

**Pressing a goal** opens its own page: a chart of where it is against a steady pace, dotted on to where it's heading, then what it's part of, the smaller goals inside it, and the daily things that went into it with how they turned out. **Let it go** is on this page, next to the main button. It says *Let go. That counts as finishing it.*

### 7.3 Progress

Dusk, because it looks back. **This is the page the whole app is for**, so it gets the most care. One strip at the top, *Week, Month, Quarter, Year*, changes everything below it, with arrows to go back in time. The strip stays put while they scroll, so they can flip between a week and a year and compare the same chart.

```
 WIDE, a year
 +----------------------------------------------------------------------+
 | 2026 so far                                                          |
 | 1 of 4 goals done, 2 behind.                                         |
 | [ Week | Month | Quarter | YEAR ]                         <  2026  > |
 |                      \ | | | | /                                     |
 |                  \ \            / /          the sky:                |
 |                - -       197        o        a ray for every evening |
 |                       evenings               o is today              |
 +----------------+----------------+----------------+-------------------+
 | Evenings       | The three      | How it felt    | Sleep             |
 | 197 of 250     | 79%            | Level +0.2     | 5h 40m            |
 +----------------+----------------+----------------+-------------------+
 | How it felt, a line over time                    | Your week's shape |
 +--------------------------------------------------+-------------------+
 | Month by month: felt, three, sleep, evenings, the line you kept      |
 +-----------------------------------+----------------------------------+
 | Goals                             | Marks                            |
 | What got your days                | Who was in them                  |
 | What goes with your better days   | Where you went                   |
 | The numbers                       | What you said would happen       |
 +-----------------------------------+----------------------------------+
 | Milestones                                                           |
 +----------------------------------------------------------------------+
```

| Part | What it answers | From | Shown |
|---|---|---|---|
| The sentence | How's it going? | `headline()` | Always |
| The sky | What did it feel like, all of it? | `sky()` | Always. Seven thick rays for a week, 365 thin ones for a year |
| Four numbers | Am I keeping it up? | `digestOf()` | Always, each beside the same point last time (*August by now: 62%*) with small bars for the last eight |
| How it felt | When did it turn? | `rolling()`, `line()` | Quarter and year |
| Your week's shape | Which days suit me? | `byWeekday()`, `columns()` | Quarter and year. A weekday needs four evenings |
| Day by day, week by week, month by month | What happened when? | `digest()` for each | Always. Rows open that day or that stretch |
| Goals | Am I on pace? | `progress()` | Always |
| Marks | Am I doing it? | `markWeeks()` | A box a day for a week or month, a box a week after that. Full means they met their number |
| What got your days | Where did the time go? | `digest().things` | Bars, longest first, with how those days felt |
| Who was in them | Who did I see? | `digest().people` | The same |
| What goes with your better days | What should I do more of? | `patterns()` | Opens at 60 evenings. Before that, a bar: *41 of 60 evenings*, and why |
| Where you went | Is it going where it matters? | Month's areas | A ring for how much it matters, a dot for what it got, widest gap first |
| The numbers | Is it moving? | Number goals and watched numbers | A small chart each, with a dashed line to the goal |
| What you said would happen | Do I know myself? | `yearly.scoreSentence()` | Once there's a forecast |
| Milestones | What have I done? | `milestones()`, `nextUp()` | What's reached, newest first, then the three nearest |

**A new person's page isn't empty.** The sky is there with one ray in it. Each part says what fills it: *You rate these ten parts of life when you close a month.*

### 7.4 Reviews

1. **Open now**, with a button each.
2. **Opening next**, soonest first, each with its emblem, when it opens, how long that is, and what it holds so far: *Opens 30 Sep at 6 pm, with September in it. 48 evenings so far.* The Wrap is last: *It needs the whole year.*
3. **Closed.** A search box, *Find something you wrote*, that looks through every line and answer on the phone. Then days as a calendar of small suns, and weeks, months and quarters as rows with the line they kept.

A dot on the tab means something's open.

### 7.5 One day

From the calendar, the sky or a row in Progress. How it felt, the line in large type, then the three, marks, what got it, who was in it, and the question with its answer. **Change this day** opens the evening review filled in.

### 7.6 The Wrap

Opens at 6 pm on 31 December, for good. Full screen, one idea on each card, thin bars at the top for how far through. Next and Back, arrow keys, or a swipe. `wrap()` decides which cards there's enough for, and writes the words.

| Card | Ground | Shows | Can be shared |
|---|---|---|---|
| Evenings closed | Night | The number, as big as it goes | Yes |
| This is how it felt | Night | The year's sky | Yes |
| June was the best of it | Dawn | Twelve bars, up and down | Yes |
| Saturdays suited you | White | Seven bars | Yes |
| Dad was there most | Ember | People, by days | No |
| Teaching got the most days | Dusk | Things, by days | No |
| Nine things begun, three finished | Night | The half circle of arcs | Yes |
| Goals done | White | The number, and the year's goals | No |
| What you kept doing | Ember | Marks, counted | No |
| In numbers | Dusk | Sleep, savings, whatever they watched | No |
| Your better days had something in common | Dawn | The strongest patterns | No |
| The day of the year | Dusk | Each month's kept line. They choose one | No |
| 4 of 8 came true | White | Forecasts, with the score | No |
| Their title for the year | Night | The sky, the chosen line, a box for the title | The picture |

**The picture** is 1080 by 1350: the sky, the year, the number of evenings and the app's name. **It never has a word they wrote or a name in it.** Anything marked *No* can't be turned into a picture at all, so nobody shares their debt by accident. Under 20 evenings, there's one kind card in place of fourteen.

**Every month gets a small one** (this isn't in the prototype). After a month is closed, the closing screen offers four cards: evenings, the sky, the month's name with its line, and the best pattern if there is one.

### 7.7 You

The initial at the top of Today, or the bottom of the tabs on a wide screen. When the evening opens, when to remind them, which day the week ends, marks, things, people, *Hide how I felt* (takes the feeling step, the sky and every feeling chart out of the app), Claude, lock, account, *Take it with you*, *Delete everything*, and *Need to talk to someone?*

### 7.8 The first evening

Five screens: a name, when the evening starts, up to three things they're carrying, up to two marks, one goal for the year. All of it can be skipped. **Then straight into closing today**, whatever time it is. The first day is open from the moment they join, so nobody has to come back later to find out what the app does. **Look around first** loads the made-up year. It's also what the people who check apps for Apple and Google will use, so it always has to work.

---
## 8. Look and feel

### 8.1 The idea

**The colour is the time of day.** Dusk, a deep petrol green, is for looking back. Daylight, white with a dawn-pink band, is for looking ahead. Goals are always in daylight. Progress and Reviews are always at dusk. Today changes from one to the other when the evening opens, and that change is the invitation. It doesn't follow the phone's dark mode, because the colour already means something.

**One shape does everything: a half circle on a horizon.** The sun crosses it during the day. It crosses again as someone goes through a review. Seven small suns make a week. Rays around it make a year. Milestones are half circles filling up. When something new needs a picture, start from there.

**One bold thing on a page, and the rest quiet.** On Today it's the dial. On Progress it's the sky. Everything else is type, thin lines and space. No cards, no shadows, no boxes inside boxes.

### 8.2 Colours

In `apps/app/src/ui/theme.ts`. Use the names, never the numbers.

| | Dusk | Daylight | For |
|---|---|---|---|
| `bg` | `#0d3236` | `#ffffff` | The page |
| `sky1`, `sky2` | `#0a2a2e` to `#185056` | `#ffece4` to `#ffc7b0` | The dial and the sky, and nowhere else |
| `field` | `#164a4f` | `#f2f5f4` | Boxes people type in |
| `ink` | `#f4f9f7` | `#0d3236` | Text |
| `soft` | `#b5d0cd` | `#47676a` (`#38575a` on pink) | Help text, labels |
| `line` | `#285a5f` | `#d5dfdd` | Lines between things |
| `edge` | `#6fa5a2` | `#6b8886` | Anything you can press or type in |
| `btn` | `#ff8d69`, ink `#2a0d03` | `#0d3236`, ink white | The main button, and what's chosen |
| `fill` | `#ee744b` | `#0d3236` | Bars |
| `accent`, `sun` | `#ff8d69` | `#c43a13`, `#e2572e` | The sun, the focus ring |

**How a day felt** has five colours of its own, and they're used for nothing else:

| | Drained | Low | Level | Good | Alive |
|---|---|---|---|---|---|
| Dusk | `#4aa0dd` | `#417fae` | `#5c8384` | `#b4674f` | `#ee744b` |
| Daylight | `#1f6f9f` | `#6a9fc2` | `#8ba3a1` | `#dd8465` | `#c43a13` |

Blue is a hard day and ember is a good one, with grey-green between them. The two ends pass a colour-blindness check on both grounds, and **the colour is never on its own**: a ray points in or out, a bar goes up or down, a sun sits above or below its line. Don't swap these for red and green.

All text measures 4.5 to 1 or better, and the edges of things you press are 3 to 1 or better on their page.

### 8.3 Type

| Use | Face | Size and line |
|---|---|---|
| Page title | Literata 500 | 32/37, wide 44 |
| The dial | Literata 500 | 33/37, wide 44 |
| A review's question | Literata 500 | 30/35, wide 36 |
| Section title | Literata 500 | 21/26 |
| Goals, kept lines | Literata 500, 400 | 19/25, 18/26 |
| What they write | Literata 400 | 19/29 |
| Body, things to do | Hanken Grotesk 400, 500 | 16/24, 17/23 |
| Small | Hanken Grotesk 400 | 14.5/21, never under 13 |
| Big numbers | Hanken Grotesk 600 | 30 in a row of four, 44 in the sky, 84 wide, 100 to 170 in the Wrap |

Their own words are always in Literata. The app's are mostly in Hanken Grotesk. That's how someone tells them apart at a glance.

Let text grow with the phone's setting. Inside charts, stop at 1.3 times. Nothing on a page has a fixed height that would cut it off.

### 8.4 Pieces

They're in `apps/app/src/ui/`. Use these before making a new one.

| Piece | Notes |
|---|---|
| `Page` | Sets the look, the status bar and the safe areas. Every tab is one |
| `FlowShell` | The frame of every review: the small half circle, the darkening ground, one button |
| `T` | All text goes through it |
| `Button` | One filled button on a screen, 48 high. `quiet` is an outline. A third choice is underlined text |
| `Segments` | One of two to five. **`Chips`** when there are more, or several can be chosen |
| `Check` | Done, partly, not, moved |
| `Sun` | How a day felt. Used at 34 to 74 |
| `Sky`, `Dial` | The two pictures |
| `GoalRow`, `PaceMark` | A goal, wherever it shows up |

Space: 20 at the sides on a phone and 44 on a wide screen. 24 to 26 above and below a section. Rows are 44 high or more, with a thin line between them.

**Widths.** Under 900 it's a phone: one column, tabs below. From 900, tabs on the left and two columns. From 1080, Today and Goals use the whole width. On a tablet held upright, use the phone layout with everything held to 640 wide.

### 8.5 The sky

One ray for every day around a half circle, first day on the left. **Out from the line is a better day, in towards the middle is a harder one.** The further, the more so. A level day is a short stub, an evening nobody closed is a small hollow dot, and days still to come are faint. The ember sun sits on today.

- It's the same picture for a week, a month, a quarter and a year. Only the thickness changes.
- **Read it by touch.** Dragging a finger along it shows each day underneath: *Tuesday 12 May. Alive. Ran three without stopping. Nobody said anything. We all knew.* A light tap of haptics on each new day. On a computer, hovering or the arrow keys.
- The words go **under** the picture, not beside the finger, so the hand doesn't cover them.
- Rays are joined into one path for each colour. A year is five shapes, not 365, so it stays smooth on an old phone.
- To a screen reader it's one picture: *197 evenings, each drawn by how it felt*. The table below it has the rest.

### 8.6 Every other chart

Draw them with `react-native-svg` from the shapes in `draw.ts`. No chart package: none of them look like this, and the pictures here are simple.

| Chart | Shape | Rules |
|---|---|---|
| How it felt | The seven-day average as a 2-point line in ink. Filled up from the middle in ember and down in blue, at 42% | The scale is words, *Alive* to *Drained*, not numbers. A gap where there were fewer than three evenings in seven. Touch reads the average, the day and its line |
| Your week's shape | Seven bars, up and down from a middle line | The number at the end of each. Starts the day after their week ends |
| Small bars in the four numbers | The last eight stretches, this one in ember | No axis, no labels. The number beside them is the label |
| Goal bars | 8 high, filled to where they are, a pale stretch to where they're heading, an upright line at today | The line is the whole point. It has a thin gap around it so it shows over the fill |
| A goal's own chart | Steps for *so many times*, a line for a number, dashed for a steady pace, dotted for where it's heading | |
| Marks | Boxes in a row | Full, part full, empty, or an outline for *before it started* and *not yet* |
| What got your days | Bars, longest first, the count in bold and a dot for how those days felt | Seven at most |
| With and without | A hollow ring for days without, a filled dot for days with, on a line from −2 to +2 | Always the counts in words: *+1.0 on 51 days with it, −0.3 on 44 without* |
| Where you went | The same, from 0 to 10, a ring for how much it matters | Widest gap first |
| Numbers | A small line each, on its own scale, with a dashed line to the goal | Never two different numbers on one chart |

**For all of them**

- Say the number next to the mark if there's room. If there isn't, touching it says it.
- Lines are thin and grey, behind the data. No background grid on a phone.
- Numbers that sit in a column use figures of equal width.
- Empty is a sentence that says what will fill it, never a chart of nothing.
- Animate a chart once, the first time it's seen: rays grow out from the line, bars from their start, 600 ms. Not on every scroll.

### 8.7 Movement and touch

| When | What happens |
|---|---|
| Moving through a review | The sun slides along its half circle, 700 ms, and the ground darkens |
| Closing a day | The sun goes under the horizon, then today's ray grows out of the sky, 600 ms, with one soft haptic |
| The evening opens while the app is up | Today fades from daylight to dusk over half a second |
| Choosing anything | A light tap of haptics |
| A milestone | Its half circle fills. That's all |
| Changing tabs | Nothing. It's just there |

With reduced motion on, none of it moves and everything still makes sense.

### 8.8 How it talks

- To one person, as *you*, in short sentences and British spelling, with curly quotes.
- Buttons say what they do: *Close the day*, *Let it go*. The message after uses the same word: *Let go.*
- **It states, and leaves the judging to them.** *5 weeks kept in a row*, not *Amazing!* Never *You missed 3 days*.
- It says when it doesn't know. *Nothing stands out yet.*
- Errors say what to do: *That didn't save. It's still on your phone, and it'll try again.*

---

## 9. Data and sync

### 9.1 Records

Everything is a **record** with a key and a body. The phone keeps every record, and the server keeps a scrambled copy.

| Key | Body (from `types.ts`) | Made by |
|---|---|---|
| `day/2027-01-12` | `Day` | The evening, a tick during the day, or tomorrow's three |
| `week/2027-01-17` | `Week`, named by its last day | Closing a week |
| `month/2027-01` | `Month` | Closing a month, or a quarter |
| `quarter/2027-Q1` | `Quarter` | Closing a quarter |
| `goal/<id>`, `mark/<id>`, `thing/<id>`, `person/<id>`, `forecast/<id>`, `watch/<id>` | One each | Wherever they're added |
| `year/2027/gather` and the other sittings | A flat object of answers, plus lists (`YEAR_FORM.md`) | The yearly review |
| `draft/…` | A review left halfway, and whether the quiet card has been put away. **Never leaves the phone** | The app |
| `settings` | Times, week, name, when they joined, what's hidden, questions switched off | You |

- **Nothing computed is ever stored.** No averages, no milestones, no *current streak*. They're worked out from the records each time, so they can't be wrong after a change. A year takes a few milliseconds.
- A day exists as soon as something's in it. `closed` says whether the evening was finished.
- Every entry in a goal's `log` has an `id`. For one of the day's three it's that thing's own id, so ticking it on a phone and a laptop counts once. **Add one** makes a new id each time, so two runs stay two.
- Deleting puts `null` in the body. It keeps its key so other devices hear about it.

### 9.2 On the phone

`store/store.tsx` holds every record in memory and gives pages a `book` and a `put`. `store/disk.ts` saves them: one SQLite table on phones, IndexedDB in the browser. A page never waits for either.

### 9.3 Sync

`syncAll()` does the whole job: send what's changed, take what's new, and go round again until nothing is waiting. **What it needs from the app** is a `post` that calls `/api/sync` with the person's token, and the last `after` number kept beside the records.

Run it when the app opens, when it comes back to the front, five seconds after the last change, and when the signal returns. If it fails, do nothing and try next time. Show nothing while it works. If it hasn't got through for three days, You says *Not backed up since Tuesday*.

**When two devices changed the same record,** `merge()` compares both with the version they started from. Something only one side changed is kept from that side. Lists keep what either added and drop what either took out. If both wrote in the same box, both are kept, one under the other. For a tick or a number, the device in hand wins.

### 9.4 The server

```
phone  ──POST /api/sync──►  person()     checks the token
        { after, changes }  sync()       checks the keys, scrambles each body
                            save_records()  one trip to the database, as that person
       ◄── saved, conflicts, changes, after ──  unscrambled for them alone
```

| Table | Holds | Who can touch it |
|---|---|---|
| `profiles` | First name, time zone, when they agreed, whether Claude is on, the weekly email | Themselves, except `ai_allowed` and `last_seq` |
| `records` | A scrambled name, a scrambled body, a version, a running number | They can read theirs. Only `save_records()` writes |
| `witnesses` | Links for the yearly outside view | The server |
| `ai_calls` | Which kind, when, how many tokens, what it cost. Never what it said | The server |
| `rate_hits` | Hashes, for slowing down repeat visitors | The server |

`save_records` never overwrites a newer version: it hands back what's there as a conflict. The running number means a device can ask *what's new since 812?* and never miss anything. A year of evenings takes about 0.3 MB.

`tooEarly()` turns away dates that can't be right anywhere on Earth. The unlocking itself happens on the phone. Someone who changes their phone's clock to open Sunday on Thursday is only fooling themselves, so don't spend effort stopping them.

### 9.5 Settings for the server

`apps/site/.env.example` lists them. `DATA_KEY_V1` and `SUPABASE_SECRET_KEY` live in Vercel and nowhere in `apps/app`. In the app, only the site's address and Supabase's two public values, as `EXPO_PUBLIC_SITE_URL`, `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`.

---

## 10. Accounts, reminders, leaving

### 10.1 No account needed to start

Everything works without one, and stays on that phone. It's kinder, and Apple asks for it when an account isn't essential. After the **third** closed evening, one card on Today:

> **Keep these safe**
> Three evenings in. Sign in and there's a scrambled copy, so a lost phone doesn't lose your year. You'll see it on your laptop too.
> **Sign in** · **Not now**

*Not now* brings it back after thirty evenings, and then never.

**In a browser, show it after the first evening instead.** Browsers treat what a site keeps as disposable, and Safari clears it after seven days of use without a visit (check that's still the rule). Ask with `navigator.storage.persist()` as well, and say *Add it to your home screen* on phones, which gives it a store of its own.

### 10.2 Signing in

A **six-digit code by email**, **Sign in with Apple**, and **Google**. If you offer Google, Apple expects its own beside it, or something equally private.

1. *Your email.* **Send me a code.**
2. *Your code.* One box that phones can fill in by themselves. It works for 15 minutes. **Send another** wakes up after 60 seconds.
3. The first time only, two ticks, neither filled in for them: *I'm 18 or older* and *I agree to what I write being kept in [region], the way the privacy page describes*. The second links to it. The server refuses to save anything until `agreed_at` is set.
4. The phone's records and the account's are put together by the same sync. Nothing on either is lost.

For Cursor: follow **Expo's** Supabase guide, not Supabase's. It keeps the session with `expo-sqlite/localStorage/install` and turns refreshing on and off with `AppState`. On the web, use the browser's own `localStorage`. Codes: `signInWithOtp({ email })`, then `verifyOtp({ email, token, type: 'email' })`. In Supabase, put the code in **both** email templates, set it to 6 digits and 900 seconds, connect Resend, and raise the hourly email limit, which starts at 30.

**Two people, one phone.** Signing out finishes a sync, then clears the phone. If something hasn't been sent, say so first: *Two evenings aren't backed up yet. Sign out anyway?*

### 10.3 Lock

*Lock with your face or fingerprint*, off until they turn it on, offered on the closing screen of the second evening. `expo-local-authentication`. Ask again after a minute away. **Always**, locked or not, cover the app with a plain dusk screen when it's in the background, so the app switcher doesn't show what they wrote.

### 10.4 Reminders in each place

| | How |
|---|---|
| iPhone and Android | Planned on the phone (5.5). Already written |
| The website | Browsers can't do that, so offer one email a week, on the evening their week opens: *Your week is open.* Nothing from inside it. `take_week_emails()` finds who's due by their own calendar |

Vercel's free plan runs one job a day. `/api/daily`, at 15:00 UTC (6 pm in Nairobi), checks `CRON_SECRET`, sends the weekly emails, then runs `tidy()`.

### 10.5 Taking it with them

*Take it with you*, in You:

- **As a document they can read:** every closed day, week, month and quarter as Markdown, newest last, made on the phone and handed to the share sheet.
- **As data:** every record as JSON.

### 10.6 Deleting everything

*Delete everything*, in You. Both stores insist on it.

> This deletes every evening, every review and your account. It can't be undone.
> Type **delete**.

The server removes the sign-in account and the database takes everything else with it. Then the phone clears itself: *It's gone.* Google also wants a web page where someone can ask for this without the app. That's `/delete`: sign in, then the same box.

---

## 11. The website

Same address, two halves. `/app` is the app itself, built for the browser from the same files. The rest is ordinary pages in `apps/site`.

| Page | What it's for |
|---|---|
| `/` | The landing page |
| `/app` | The app |
| `/2026.html` | The 2026 review on one page, already made. Take it down in February |
| `/privacy` | Section 14.1. Both stores link to it |
| `/help` | Questions and answers, and a way to write to you |
| `/method` | Section 2, for anyone who wants to know why |
| `/delete` | Section 10.6 |
| `/w/[token]` | The three questions for the yearly outside view (13.4) |

**The landing page** is the sky from Zawadi's year, as wide as the window, and it can be read by touch. Then:

| Where | Words |
|---|---|
| Title | *Close the day. See the year.* |
| Under it | *Three minutes in the evening. Ten at the end of the week. It all adds up to a picture of your year, with your goals in it.* |
| Buttons | **Start tonight** (opens `/app`), and the two store buttons once they exist |
| Under the sky | *A made-up year. Every ray is an evening: out is a better day, in is a harder one.* |
| Next | Five rows, day to year, each with its emblem, when it opens and what it's for (section 1) |
| Then | *It tells you what goes with your better days, and says so when it can't.* With the picture of Zawadi's four patterns |
| Then | *Only you can read it.* The first two paragraphs of 14.1 |
| Foot | *These studies back the individual pieces. None of them tested an app like this one.* Link to `/method` |

**When someone pastes the link into WhatsApp,** the preview is most people's first look: 1200 by 630, the sky and the title.

**Help**

| Question | Answer |
|---|---|
| *I missed a few days. Have I ruined it?* | *No. A week is kept with five evenings, and nothing you've reached is ever taken away.* |
| *Can I open Sunday's review early?* | *No. It opens when the week is over. What it holds so far is in Reviews.* |
| *Why doesn't it tell me what makes me happier?* | *It needs 60 evenings, and even then it only says something when it's unlikely to be luck.* |
| *Can I use my phone and my laptop?* | *Yes. Sign in with the same email on both.* |
| *My code hasn't come.* | *Look in spam, then press Send another. Only the newest one works.* |
| *Reminders don't come on my Android phone.* | *Some phones put apps to sleep to save battery. Look for battery settings, find the app, and allow it to run in the background.* |
| *I need to talk to someone.* | The support page |

---
## 12. Claude

Optional, and the last thing to switch on. **Everything in the app works without it.** Claude never runs by itself: someone presses a button, and only what that button needs is sent.

| | Where | What's sent | Model | How many |
|---|---|---|---|---|
| **Read my week** (`week_note`) | The end of a weekly review | That week's days and answers | Sonnet 5.6 | 2 a week |
| **What was this month about?** (`month_themes`) | The end of a monthly review | That month's days, weeks and ratings | Sonnet 5.6 | 2 a month |
| **Second reader** (`quarter_reader`) | Before *Next quarter* | The quarter's months, weeks, lines, goals and forecasts | Opus 5.6 | 2 a quarter |
| `follow_up`, `questions`, `reader`, `argue` | The yearly review, as `prototype-year.html` shows | As it did there | Both | 60, 2, 3, 3 a year |

The prompts, the reply shapes, the limits and the call are in `lib/server/ai.ts`. `writingFor()` in core builds exactly what's sent, so there's one place to look.

**Ask first.** The first press opens a panel: *This sends what you've written this week to Claude, an AI made by Anthropic, and brings back a reply. Only what the button needs is sent, and only when you press one. Anthropic normally deletes it within 30 days and doesn't train on it.* **Go ahead** · **Not now**. Going ahead sets `ai_on`. Apple requires this step before anything goes to somebody else's AI.

**It's yours to pay for, so it's yours to allow.** `ai_allowed` is false until they type `AI_INVITE_CODE` in You. The server sets it, and nobody can set it for themselves. Leave the code empty in Vercel and everyone is let in.

**The route, in order**

1. `person()`. Then finish a sync, so the server has what the phone has.
2. Load their records, unscramble them, `toBook()`, `writingFor()`. Don't take the text from the phone.
3. `reserve_ai_call()`. It checks both switches, the limit and the month's budget in one step.
4. `ask()`. Give the route `export const maxDuration = 300`.
5. Mark the call `ok` or `failed`, with tokens and cost. A failed one doesn't use up their limit.
6. If `care` is true, return only that. The app opens the support page. **Don't store, log or count that it happened.** It's the most private thing in the whole system.
7. Otherwise check every quote with `yearly.realQuotes`, drop a theme left with none, and save the reply inside that week's, month's or quarter's record as `claude`, with the date.

**What it looks like.** A thin accent line on the left, their quotes in Literata, and *Claude read this on 13 September* underneath. Never a chat window, never a face.

| When it can't | Say |
|---|---|
| `enoughToRead()` says no: under 3 closed days in a week, 8 in a month, 15 in a quarter | *There isn't much to read yet.* |
| `limit_reached` | *That's the last one for this week.* |
| `month_cap_reached` | *Claude is switched off here until next month. Everything else still works.* |
| It declined | *Claude passed on that one.* |
| Anything else | *That didn't go through. Try again.* |

**Cost.** At list prices on 24 December 2026, estimating tokens at four characters each and allowing for its thinking: about 1.5 cents a week, 2.5 a month, 9 a quarter, and 40 for the year. That's under $2 a year for someone who presses everything once. `AI_MONTH_CAP_USD` stops it for everybody when the month's budget is gone. Set a limit in the Anthropic Console as well, so a mistake in our code can't run up a bill.

**The prompts haven't been run on Claude yet.** In Milestone 6, try each one on Zawadi's year and read what comes back before anyone else does.

---

## 13. The yearly review

The seven sittings from `prototype-year.html`, with every word in `YEAR_FORM.md`: **Gather, Ledger, Replays, Under the year, Mirror, Three years, Commit**, and then **One page**. It opens on 26 December and stays open to the end of January. **For 2026 there's `/2026.html`,** a page of its own, so this can wait until people have a year of evenings to fill it with.

### 13.1 What's different inside the app

- **It opens half filled in.** `yearStart()` does it once, the first time they open it. Everything can be changed.
- **The first question stays blank.** *What was {past}?* only works if they haven't seen the answers yet. Nothing else on the page shows until they've written something, or pressed *Skip*.
- The Check-ins page is gone. The quarterly reviews do that now.
- On a phone, one question on a screen, in `FlowShell`. On a wide screen, the page as the prototype has it.
- Each sitting is one record, so two devices can work on different sittings without meeting.

| The evenings know | It fills in |
|---|---|
| Each month's kept line and how it felt | Gather, month by month |
| Watched numbers, first and last | Gather, the numbers |
| Things, with start, end and how those days felt | The Ledger. Hours stay blank, because nobody logged them |
| Ten parts of life, averaged | The Ledger, matters and got |
| The quarters' decisions | Replays, to choose from |
| Goals reached | Under the year, wins to choose from |
| People, and how often | Mirror |

### 13.2 What it hands back

When they finish Commit, one screen shows what's about to change, with a tick beside each: *Set these up for {next}.*

| In Commit | Becomes |
|---|---|
| Up to three goals | Year goals. What's true *by the end of March* becomes the first quarter's goals, each part of its year goal |
| Keep, Park, Hand over, End | The thing carries on, is marked stalled, or gets an end date |
| Forecasts | Forecasts, due on the dates they name |
| *One to keep* and *One to start* | Offered as marks, three times a week to begin with |
| Mirror's *more, same, less* | People's `want`, which the nightly question uses |

### 13.3 Taking it away

- **One page** prints on one side of A4.
- **Download as Word**, made on their device with `docx`: A4, Georgia headings, Calibri text. Unanswered questions get ruled lines, so a blank copy works as a printed workbook.
- The Markdown and JSON exports in 10.5 include it.

### 13.4 Three people

In Mirror, each of three people gets a private link to three questions. No account, no app.

- **Get the link** makes a `witnesses` row and opens the share sheet: *Hey, I'm closing off my {past} properly and I want an outside view, not just mine. Three short questions, and honest beats nice: {link}*
- A link is 22 random characters, works for 60 days, for one reply. Only its hash is used to find it.
- `/w/[token]` is on dawn pink: no cookies, `noindex`, no referrer. *{name} asked for your outside view.* 1. When did you see {name} at their best this year? 2. What does {name} do that gets in their own way? 3. What should {name} do less of in {next}? 4. Anything else? **Send it to {name}**
- *Only {name} sees this. If they ask Claude to read their review, it reads your reply too.*
- A reply stays shut until they've written what they think it says. The server doesn't send it to the phone until **Open it** is pressed.
- 30 views and 5 replies an hour from one address, with `allow_hit()`. A preview fetched by WhatsApp doesn't count as opening it.
- Already answered: *You've already answered this one. Thank you.* Expired or switched off: *This link isn't open any more. Ask {name} for a new one.*

---

## 14. Privacy, support, the law

### 14.1 The privacy page

Use these words and fill in the brackets. Keep it this short. Change it in the same commit as anything that changes what it says.

> **Who can read what you write**
>
> Only you. It's kept on your phone. If you sign in, a copy goes to our server so you don't lose it, scrambled before it's stored. Someone who got hold of the database would see nonsense, and couldn't tell which day was which.
>
> [Your name] runs this and holds the key that unscrambles it. They don't read anyone's evenings. They could if they set out to, so you're trusting them the way you'd trust a friend with a diary.
>
> If you press a button that uses Claude, what that button needs goes to Anthropic, the company that makes it. Anthropic normally deletes it within 30 days and doesn't train on it. It's off until you turn it on.
>
> **What's kept**
>
> On our server: your email, first name and time zone, your scrambled evenings and reviews, whether you asked for a weekly email, and how many times you've used Claude. If you ask friends for an outside view, what they write back is there too, scrambled the same way. Your averages, patterns and milestones aren't kept anywhere: they're worked out fresh each time. No adverts, no tracking, nothing sold.
>
> **Where, and for how long**
>
> With Supabase in [region]. Vercel hosts the website and Resend sends the emails. It stays until you delete it. *Delete everything*, in the app or at [address]/delete, removes it straight away, and it drops out of backups within [7 days].
>
> **Your say**
>
> You can take a copy or delete it all, any time. For anything else, write to [your email]. In Kenya you can also complain to the Office of the Data Protection Commissioner.
>
> This is a set of questions and some arithmetic. It isn't therapy or medical advice, and it can't tell you what's wrong or right with you.

### 14.2 What must never happen

- Something they wrote in a notification, an email, a log, a crash report, a web address or an analytics event.
- Any analytics or crash package that records screens. If you need numbers, count evenings closed each day on the server, with no names.
- A screen that shows one person's data to another. There are no friends, feeds or leaderboards in this app. If you ever add sharing, it's one card at a time, chosen by them.

### 14.3 Someone to talk to

People will have bad years in here. The support page is in from the start (`support.ts`, `support.tsx`), and there are four ways to it:

1. A link in You, always.
2. A link at the foot of every step of the longer reviews.
3. The same link in the evening, when they choose *Drained*.
4. **A quiet card on Today after a heavy couple of weeks**, when at least seven evenings of the last fourteen were closed and seven in ten of them were low: *It's been a heavy couple of weeks. If it would help to talk to someone, there are people who pick up.* **See who** · **Not now**. Once a fortnight at most. The phone works it out, and nothing about it is ever sent or counted.

Fixed words and checked numbers only. Never Claude's. The app never says what might be wrong, and never says it's worried about them. **Ring every number before you launch, and again each December.** They came from public listings and nobody has rung them for this guide. For a country that isn't in the file, show *Find a helpline in your country* on its own.

### 14.4 The law, briefly

This isn't legal advice. It's what to look up.

- How someone feels and sleeps, and what they write about family, faith and money, is **sensitive** under Kenya's Data Protection Act. That's why there's a separate tick for it, and easy download and delete.
- **Registering** with the Data Protection Commissioner isn't required while you have under 10 staff and under KES 5 million a year, but the rest of the Act still applies, and some activities aren't exempt. Non-profits have to register whatever their size, so check before putting it under an NGO's name.
- Copies will be stored **outside Kenya**. The Act asks for consent and proper safeguards, so the tick names the region.
- **Adults only.** A child's data needs a parent's consent and a way to check age. Set both stores to 18 and over, and don't market it to schools.
- **If data leaks** and could really harm someone, the Commissioner has to be told within 72 hours of you finding out.
- People in the EU, the UK and elsewhere bring their own laws with them once it's in the stores.
- **Talk to a lawyer before Milestone 8.** Friends and family are one thing. The public is another.

---

## 15. The stores

### 15.1 What they check, and what we do

| They want | Which | We do |
|---|---|---|
| An app that does more than a website | Apple 4.2 | Works offline, reminders, haptics, lock |
| No sign-in unless it's needed | Apple 5.1.1 | None needed. Offered after three evenings |
| A private way to sign in beside Google | Apple 4.8 | Sign in with Apple, and an email code |
| Deleting the account inside the app | Both | *Delete everything*, in You |
| A web page to ask for deletion | Google | `/delete` |
| Clear permission before sending anything to someone else's AI | Apple 5.1.2 | The panel in section 12. It names Anthropic |
| Nothing private in notifications, and an app that works without them | Apple 4.5.4 | `NUDGE` says nothing about the person |
| A way for their checkers to see everything | Both | **Look around first.** They can't receive an email code, so say this in the review notes |
| A privacy policy at a web address | Both | `/privacy` |
| No medical claims | Both | We never say it treats, diagnoses or improves mood |
| The **Health apps** form | Google | **Every developer has to fill it in, even for a closed test.** Declare *Stress management, relaxation, mental acuity*, and sleep if it's on the list |
| 12 testers for 14 days, on a new personal account | Google | Milestone 4 starts the clock |

### 15.2 Putting it on phones

You don't need a Mac. Expo builds both apps in the cloud. In `apps/app`:

1. `npx eas-cli@latest login`, then `npx eas-cli@latest init`. This writes a project id into `app.json`.
2. In `app.json`, change `com.example.evenfall` in both places to your own, such as `ke.co.yourname.evenings`. **You can never change it after the first upload.**
3. **A development build**, which replaces Expo Go and has everything in it: `npx eas-cli@latest build --profile development --platform android`. The iPhone one needs your Apple membership, and it registers each phone.
4. **For testers:** `--profile production` for both, then `npx eas-cli@latest submit`. On Apple's side they get TestFlight, up to 10,000 people, after a short review. On Google's, a closed test with a list of email addresses.
5. **Small fixes** go out with `npx eas-cli@latest update`, with no new build and no review, as long as only our own code changed. Run `update:configure` once first, before the build your testers get.

### 15.3 The listing

| | |
|---|---|
| Name | *[Your name for it]: evening review* |
| Subtitle, 30 letters | *Close the day. See the year.* |
| First lines | *Three minutes in the evening. How it felt, what got done, one line worth keeping, and three things for tomorrow. Ten minutes at the end of the week. It adds up to a picture of your year.* |
| Then | *Goals from today to December, with a line on each one showing where you'd need to be. What goes with your better days, and an honest answer when nothing does. A review for every week, month and quarter that unlocks when its time is up. A Wrap on New Year's Eve.* |
| Then | *It works with no account and no signal. Lock it with your face or fingerprint. Take everything with you, or delete it, in one press.* |
| Last | *This isn't therapy, a medical device or medical advice.* |
| Pictures, in order | The dial at dusk · the year's sky · Goals with the lines on the bars · a week opening · *What goes with your better days* · the Wrap. All with Zawadi's year, and say so in small print |
| Category | Lifestyle, or Productivity. Not Medical |

**Apple's privacy questions:** contact details (email, first name), user content, and health, because feeling and sleep are safest declared as that. All for the app to work, linked to the person, none for tracking. **Google's:** the same, plus *encrypted in transit*, *people can ask for deletion*, and *optional*, since it works without an account.

---

## 16. Build order

One milestone, one chat. Paste the prompt, look at the result, commit, start a new chat.

**If people start on 1 January,** you don't need all of it by then. Reviews unlock over time, so nobody can open a month before 31 January, whatever you've built.

| Needed by | What | Where |
|---|---|---|
| Now | The 2026 review | Done: `/2026.html` |
| 1 January | Today, Goals and Progress | Milestone 1 |
| Sunday 3 January | The week, Reviews and You | Milestone 2, first half |
| Before anyone has a month of evenings in there | Accounts, so a lost phone doesn't lose them | Milestone 3 |
| 31 January | The month | Milestone 2, second half |
| 31 March | The quarter | Milestone 2, second half |
| 26 December 2027 | The yearly review inside the app | Milestone 7 |
| 31 December 2027 | The Wrap | Milestone 5 |

If you're short of time, stop Milestone 2 after the week, do Milestone 3, then come back.

### Milestone 0: get it running (you, tonight)

Section 0. Close an evening. If something's odd on your phone, that's the first thing to tell Cursor, because **nobody has run this on a real phone yet**: it's been bundled for both and used in a browser.

### Milestone 1: Progress and Goals

> Read AGENTS.md, apps/app/AGENTS.md, and sections 1, 4, 7.2, 7.3, 7.5 and 8 of docs/BUILD_GUIDE.md. Open docs/prototype-app.html and study Progress at all four ranges and Goals, on a phone and on a wide screen, with the time set to 8 September.
>
> Finish the Progress page and the Goals page in apps/app until they match, including a goal's own page, one day's page, the goal form, and the goals map on a wide screen. Every number comes from @app/core. Draw the charts with react-native-svg from the shapes in draw.ts. Make each chart its own component in src/ui/charts, readable by touch with its words underneath. Then add "A month ago" and the wide layout to Today.
>
> Test with Look around first, and with an empty account on its first day.

**Done when** the made-up year shows the same numbers as the prototype at every range, dragging along the sky is smooth on a real phone, every empty part says what will fill it, and nothing scrolls sideways at 360.

### Milestone 2: the longer reviews

> Read AGENTS.md and sections 5, 6, 7.4, 7.7 and 8 of docs/BUILD_GUIDE.md. In docs/prototype-app.html, go through the week on 13 September, the month on 31 August and the quarter on 30 September, all the way to the end.
>
> Build them in apps/app on FlowShell, with the words from content.ts and the steps in section 6. Use folds() for the extra steps when one review takes another with it. Keep half-finished reviews the way the evening one already does, in a record called draft/<kind>/<period>, which never leaves the phone. Then build Reviews with the calendar, the search and the closed lists, and You with every setting in 7.7 except lock, account and Claude.
>
> Add tests for anything new in core.

**Done when** a week, a month and a quarter can be closed from start to finish, a review left halfway is still there tomorrow, 31 January 2027 offers a month and no week, and changing when the evening opens changes what's locked straight away.

### Milestone 3: accounts, sync and the website

> Read AGENTS.md and sections 9, 10, 11 and 14 of docs/BUILD_GUIDE.md. The database, scrambling, sync loop and /api/sync are written and tested. Don't rewrite them.
>
> Connect apps/app to them: signing in with a code, Apple and Google, the two ticks, syncing at the moments listed in 9.3, signing out, taking it with you and deleting everything. Write the server routes for the profile, deleting and the daily job. Then build the website's pages.
>
> Tell me, in order, exactly what to set up in Supabase, Resend and Vercel.

**Done when** the same account on a phone and a laptop shows the same evening, an evening closed in flight mode arrives later, two devices that changed one day both keep their words, the database shows nothing readable, and deleting leaves no rows behind. **Then share the website.**

### Milestone 4: on real phones

> Read AGENTS.md and sections 5.5, 8.7, 10.3, 10.4 and 15.2 of docs/BUILD_GUIDE.md. Search Expo's docs for anything you use.
>
> Set up EAS and development builds. Finish reminders on both phones, including opening the right review when one is pressed. Add the lock, the plain cover in the app switcher, haptics and the movements in 8.7. Go through every page with VoiceOver and TalkBack, and with the phone's largest text.
>
> Then walk me through TestFlight and a Google closed test, step by step.

**Done when** a reminder arrives at 8:30 on an iPhone and an Android phone with the app closed, none arrives after the evening's closed, and your first testers have it.

### Milestone 5: the Wrap

> Read AGENTS.md and section 7.6 of docs/BUILD_GUIDE.md. In docs/prototype-app.html choose 31 December and open the Wrap.
>
> Build it in apps/app from wrap(), with the picture to share made on the phone. Then the four-card one after each month. Test it with the made-up year, with a year of 25 evenings, and with 10.

**Done when** the picture has no words or names in it whatever's in the data, and it opens at 6 pm on 31 December and not a minute before.

### Milestone 6: Claude

> Read AGENTS.md and section 12 of docs/BUILD_GUIDE.md. Read apps/site/src/lib/server/ai.ts and packages/core/src/writing.ts.
>
> Build the routes and buttons for the week, the month and the quarter. Run each one on the made-up year, show me exactly what was sent and what came back, and tell me what it cost.

**Done when** you've read ten replies and would send them to a friend, a reply with `care` leads to the support page and leaves no trace, and the budget stops it when you set it to a cent.

### Milestone 7: the yearly review

> Read AGENTS.md, section 13 of docs/BUILD_GUIDE.md and all of docs/YEAR_FORM.md. Study docs/prototype-year.html with "Fill with a made-up year".
>
> Build the seven sittings and the one page in apps/app, opened already filled in by yearStart(). Then the screen that hands goals, things and forecasts back, the outside view with its page on the website, the Word file and printing.

**Done when** every key in YEAR_FORM.md saves and comes back, the first question shows nothing else until it's answered, and three real people have answered a link. Until this is done, leave the year out of Reviews.

### Milestone 8: the stores

> Read AGENTS.md and sections 14, 15, 17 and 18 of docs/BUILD_GUIDE.md. Go through section 18 line by line, check each one yourself where you can, and give me a list of what's left for me.

### After that, maybe

A widget with the week's suns. Sleep filled in from Apple Health or Health Connect, which brings its own rules. Swahili, since every word is already in one file. A photo a day. Two people sharing one goal. Wait until people have used it for a month and ask them.

---

## 17. Tests

**Written and passing:** 37 in `packages/core` (unlock times, folding, reminders, goals, evenings, patterns, questions, milestones, the Wrap, the pictures, what's sent to Claude) and 28 in `apps/site` (who can reach which rows, in a real Postgres inside the test; two phones, offline, putting their changes together; scrambling; the request to Claude, against a stand-in).

**Add as you go**

- Anything new in core gets a test in the same commit.
- One Playwright run through the website: first evening, close a day, refresh, sign in, close a week.
- On a real iPhone and a real Android phone, before each release: a reminder with the app closed · flight mode for an evening · the clock moved to 31 January · the largest text · VoiceOver or TalkBack through one evening · a phone with little space left.

**Try to break these first,** because they're the ones people will hit: closing Tuesday at 1 am on Wednesday, two devices on the same evening, changing time zone mid-week, a clock change, an evening with nothing in it, a name with an emoji in it, 40 things in the list, and a year with one evening.

---

## 18. Before you launch

**For you**

- [ ] The name is free in both stores and as a trademark, and it's changed in `content.ts` and `app.json`
- [ ] Every number in `support.ts` has been rung
- [ ] The brackets on the privacy page are filled in, and it's true
- [ ] `DATA_KEY_V1` is in your password manager and in one other place
- [ ] Supabase is on a plan with backups, and you've restored one to a test project
- [ ] The Anthropic key has a monthly limit
- [ ] A lawyer has read the privacy page (before Milestone 8)
- [ ] Ten people have used it for two weeks. You've asked what annoyed them, not whether they liked it

**For Cursor to check**

- [ ] Nothing in `apps/app` contains a secret key. Search the built files as well
- [ ] Search every log, notification and error for anything a person wrote
- [ ] Signed out, `/api/sync` answers 401. Signed in as someone else, it returns none of their rows
- [ ] Deleting an account leaves nothing in any table
- [ ] It opens and closes an evening in flight mode, from a cold start
- [ ] Text at the largest size, 360 wide, both looks: nothing cut off
- [ ] **Look around first** works on a fresh install, with no account
- [ ] The store pictures say *a made-up year*

---

## 19. If you started with the first guide

The first version was a website for the yearly review. This one replaces it.

| From the first guide | Now |
|---|---|
| The seven sittings, every question, the look | Kept. Milestone 7, `YEAR_FORM.md`, `prototype-year.html` |
| `lib/calc.ts`, `lib/arcs.ts`, `lib/quotes.ts` | In `packages/core/src/yearly/`, unchanged |
| `lib/server/crypto.ts` and `ai.ts` | In `apps/site/src/lib/server/`, updated |
| Tables called `reviews`, `answers`, `items`, `reminders` | **Gone.** One table, `records`, holds everything. Start with an empty database |
| Check-ins | Replaced by the quarterly review |
| *No streaks, no celebrations* | Half kept: no streaks. Milestones are in, and they only ever get added |
| Invite code to use the site | Only for Claude now, since the stores expect an app anyone can use |
| A Next.js form | The app is Expo. Next.js runs the website and the server |

If you'd already built some of it and nobody has written anything real, start from this folder and leave the old one. If somebody has, tell Cursor, and it can move their answers into `year/2026/…` records before anything's deleted.

---

## 20. Where the facts came from

Checked on 24 December 2026. If one of these has changed, Cursor should follow the page and tell you.

| For | Page |
|---|---|
| Expo SDK 58 | https://expo.dev/changelog/sdk-58 |
| Which phones Expo Go works on | https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/ |
| Notifications planned on the phone | https://docs.expo.dev/versions/latest/sdk/notifications/ |
| Expo with Supabase | https://docs.expo.dev/guides/using-supabase/ |
| Expo's plans | https://expo.dev/pricing |
| Apple's rules for apps | https://developer.apple.com/app-store/review/guidelines/ |
| Google's Health apps form | https://support.google.com/googleplay/android-developer/answer/14738291 |
| Next.js security release, 16.5.2 | https://nextjs.org/blog/december-2026-security-release |
| Supabase sign-in codes, and sending your own email | https://supabase.com/docs/guides/auth/auth-email-passwordless · https://supabase.com/docs/guides/auth/auth-smtp |
| Supabase plans, and when free projects pause | https://supabase.com/pricing · https://supabase.com/docs/guides/platform/free-project-pausing |
| Vercel's free plan | https://vercel.com/docs/plans/hobby |
| Claude's models and prices | https://platform.claude.com/docs/en/models/overview |
| How long Anthropic keeps API data | https://privacy.claude.com/en/articles/7996866-data-retention |
| Kenya: the Act | https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf |
| Kenya: who has to register | https://www.odpc.go.ke/wp-content/uploads/2025/07/Data-Controllers-360-Degrees-Compliance-Requirements.-Z-Card.pdf |
| Kenya: moving data abroad | https://www.odpc.go.ke/wp-content/uploads/2026/04/Guidance-Note-on-Cross-border-Data-Transfers.pdf |

The studies are linked in section 2. Where there's a title and no link, the finding came from a summary of the paper, so read the paper before quoting it on the website.

**What was checked while writing this.** The app bundles for iPhone and Android and generates both native projects. In a browser, the first evening, closing a day, saving and reopening were used end to end. The website builds and serves the app at `/app`. All 65 tests pass. The prototype was opened on 1,860 screens at five widths with no errors and nothing scrolling sideways.

**What wasn't.** A real iPhone or Android phone, so no reminder has actually arrived. A real Supabase project, a real sign-in email, live replies from Claude, a deployment, a store review, and the phone numbers.
