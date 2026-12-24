// content.ts
// Every word in the daily, weekly, monthly and quarterly reviews. The app, the website and the prototype all read this file.
// {name} style gaps are filled in by the screen. The yearly review has its own file.
import type { Feel, Kind } from "./types";

export const APP = { name: "Evenfall", line: "Close the day. See the year." }; // a working name: change it here and nowhere else

export const FEELS: { v: Feel; name: string }[] = [{ v: -2, name: "Drained" }, { v: -1, name: "Low" }, { v: 0, name: "Level" }, { v: 1, name: "Good" }, { v: 2, name: "Alive" }];

export const AREAS: Record<string, string> = { family: "Family", love: "Love", friends: "Friends", body: "Body", rest: "Rest", work: "Work", money: "Money", learning: "Learning", faith: "Faith or spirit", giving: "Giving back" };

export type Step = { id: string; title: string; help?: string; ph?: string; optional?: boolean };

export const REVIEW: Record<Kind, { name: string; verb: string; closed: string; minutes: string; opens: string }> = {
  day: { name: "Daily", verb: "Review today", closed: "{weekday} reviewed", minutes: "About three minutes", opens: "every evening" },
  week: { name: "Weekly", verb: "Close the week", closed: "Week closed", minutes: "About ten minutes", opens: "on the last evening of your week" },
  month: { name: "Monthly", verb: "Close the month", closed: "{month} closed", minutes: "About fifteen minutes", opens: "on the last evening of the month" },
  quarter: { name: "Quarterly", verb: "Close the quarter", closed: "Quarter closed", minutes: "About forty minutes", opens: "on the last evening of March, June and September" },
  year: { name: "Year", verb: "Close the year", closed: "{year} closed", minutes: "Seven sittings, two hours or so in all", opens: "Opens on 26 December, and stays open until the end of January" },
};

export const INSTALL = {
  title: "Install Evenfall",
  lead: "Add Evenfall to your home screen and open it like an app.",
  action: "Install",
  iphone: "On iPhone, tap Share, then Add to Home Screen.",
  ready: "Evenfall is on this device.",
};

export const LAND = {
  lead: "Three minutes in the evening. Ten at the end of the week. It all adds up to a picture of your year, with your goals in it.",
  sky: "A made-up year. Every ray is an evening: out is a better day, in is a harder one.",
  touch: "Touch the sky to read a day.",
  notYet: "Not yet.",
  notReviewed: "Not reviewed.",
  reviewed: "Reviewed",
};

export const HUB = {
  title: "Reviews",
  lead: "Daily, weekly, monthly, quarterly, and the year. Each one is here, with when it opens and what you have already done.",
  daily: "Review today against the goals you set, then look back at any day you have finished.",
  weekly: "Once a week: see the seven days together, keep one line, and set next week.",
  monthly: "Once a month: name it, see where your time went, and set next month.",
  quarterly: "Four times a year: look at three months, and decide what to keep or let go.",
  year: "The 2026 review. Seven sittings. Sign in to open it. It stays with your account.",
  yearNow: "It is kept with your account.",
  yearLater: "The yearly review inside the app opens on 26 December. Until then, the 2026 review is here after you sign in.",
  yearTitle: "The year",
  yearPage: "2026 review, 2027 plan",
  yearPageHelp: "Seven sittings, one an evening. Sign in to open it. What you write is scrambled and kept with your account.",
  yearNeed: "Create an account first. The evenings and the 2026 review stay inside.",
  openYear: "Open the 2026 review",
  enter: "Create an account",
  haveAccount: "I already have an account",
  openNow: "Open now",
  opens: "Opens",
  past: "Already done",
  find: "Find something you wrote",
  none: "None yet.",
  reviews: "See all reviews",
  waiting: "You can fill this in when it opens.",
  opensToday: "Opens today at {time}.",
  closedToday: "Today is reviewed.",
};

export const HELLO = {
  name: "What should we call you?",
  evening: "When does your evening start?",
  eveningHelp: "Your daily review opens then. You get one reminder, before bed.",
  things: "What is taking your time?",
  thingsHelp: "Work, a business, family, a home, study, faith, health. Anything you are carrying. Three is enough to start. You can skip this.",
  thingLabels: ["Something you are carrying", "Another, if you have one", "And one more"] as const,
  thingPh: ["Work, a business, or a job", "Family, a home, or someone you look after", "Study, health, faith, or something else"] as const,
  marks: "Anything you want to do most weeks?",
  marksHelp: "Small repeats, like a walk or a phone call. Two is plenty. Missing a day costs nothing.",
  markLabels: ["One thing", "Another, if you like"] as const,
  markPh: ["A walk", "Call someone"] as const,
  goal: "One thing you want to be true by the end of the year",
  goalHelp: "You can add two more later, and change all of them.",
  goalLabel: "A goal for the year",
  goalPh: "I can run ten kilometres",
  signIn: "Sign in",
  start: "Start tonight",
  look: "Look around first",
  year: "Do the 2026 review",
  startHelp: "Your evenings and the 2026 review stay with this account.",
};

export const ACCOUNT = {
  title: "Sign in",
  signUp: "Create an account",
  account: "Account",
  signIn: "Sign in",
  lead: "Use your email and a password. Your year stays with you, on this phone and any other.",
  signUpLead: "Choose an email and a password. You can sign in again on another phone or a laptop.",
  email: "Your email",
  password: "Your password",
  passwordHelp: "At least eight characters.",
  enter: "Sign in",
  create: "Create account",
  haveAccount: "I already have an account",
  needAccount: "I need an account",
  confirm: "Check your email to finish creating the account, then sign in.",
  age: "I’m 18 or older",
  agree: "I agree to what I write being kept, the way the privacy page describes.",
  continue: "Continue",
  later: "Not now",
  signedIn: "Signed in as {email}",
  signOut: "Sign out",
  keep: "Keep this year safe",
  keepHelp: "Sign in and there is a scrambled copy, so a lost phone or a cleared browser does not lose your year.",
  missing: "Accounts are not ready yet. Try again in a moment.",
  badEmail: "That email does not look right.",
  badPassword: "That email or password did not work.",
  weak: "Use a password of at least eight characters.",
  taken: "That email already has an account. Sign in instead.",
  tryAgain: "That did not go through. Try again in a moment.",
  forgot: "Forgot your password?",
  forgotLead: "Type your email and we will send a link to choose a new password.",
  sendReset: "Send the link",
  resetSent: "If that email has an account, a link is on its way. Open it to choose a new password.",
  newPassword: "A new password",
  savePassword: "Save the new password",
  resetDone: "Your password is changed. Sign in with it.",
  resetBad: "That link has expired. Ask for a new one.",
  changePassword: "Change password",
  passwordSaved: "Your password is changed.",
  backToSignIn: "Back to sign in",
};

export const PLAN = {
  today: "Today’s things",
  tomorrow: "Tomorrow’s things",
  write: "Write tomorrow’s things",
  writeHelp: "Each one can sit under a goal. Linking is optional. Tomorrow you mark them done, or push them on.",
  todayHelp: "Change the words if the day changed. Mark done, or send an unfinished one to tomorrow.",
  labels: ["The one that matters", "Another", "And one more, if there’s room"] as const,
  another: "Another thing",
  add: "Add another",
  done: "Done",
  push: "Tomorrow",
  pushed: "Pushed to tomorrow.",
  full: "Tomorrow’s list is full. This one is marked as moved.",
  none: "Nothing planned yet. Write tomorrow’s things tonight.",
  part: "Part of a goal",
  partHelp: "A goal one level up, or nothing bigger. Linking is optional.",
  undo: "Not done",
  edit: "Edit",
  save: "Save",
  swipe: "Swipe right to mark done. Swipe left to take an unfinished one to tomorrow.",
  notToday: "Not today",
  below: "Tomorrow’s things are below.",
  dayThings: "The day’s things",
  doneRate: "Daily things done",
};

export const GOALS_COPY = {
  title: "Goals",
  lead: "Year, then quarter, then month, then week. A daily thing can sit under a weekly goal, and the effort climbs the chain. Linking is optional.",
  year: "Set your goals for {year}",
  quarter: "Set this quarter’s goals",
  month: "Set this month’s goals",
  week: "Set this week’s goals",
  edit: "Edit the goal",
  save: "Save",
  add: "Add a goal",
  effort: "{done} done, out of {n} daily things you chose for it.",
  noneEffort: "None of your daily things have been for this yet.",
  three: "Three at a time. Finish one or let one go to add another.",
  empty: "Nothing set for this {kind}.",
  thisWeek: "This week",
  thisMonth: "This month",
  thisQuarter: "This quarter",
  thisYear: "This year",
  noneWeek: "No goals for this week yet. Add one on the Goals page.",
  noneSet: "No goals were set for this {kind}.",
  noneToday: "No weekly or monthly goals yet. Add them so today has something to review.",
  checkHelp: "What you set, next to what happened. Then you can set the next ones.",
  dayScore: "{done} of {planned} done today. {toward} of them sat under a goal.",
  dayScoreNone: "Nothing was planned for today.",
  addGoal: "Add a goal",
  markDone: "It’s done",
  markCarry: "Carry it on",
  markLet: "Let it go",
  due: "A new {kind} is starting. Look at what you set, then add goals if you like.",
};

export const LOOK = {
  title: "A view of you",
  lead: "Send this link. People can write a review of you without giving their name. Only you see what they write.",
  make: "Make a link",
  share: "Share the link",
  copied: "Link copied.",
  none: "No reviews yet.",
  from: "What people wrote",
  needSign: "Sign in to make a link, so the reviews come to you.",
  pageTitle: "Write a review",
  pageLead: "{name} asked people to write honestly, without a name.",
  pageLeadAnon: "Write honestly. You do not need to give a name.",
  field: "Your review",
  send: "Send",
  thanks: "Thank you. They will see this.",
  gone: "This link no longer works.",
  short: "A few sentences is enough.",
  tooShort: "Write a little more, then send.",
};

export const EVENING: Step[] = [
  { id: "goals", title: "Where do your goals stand today?", help: "What you set, next to where it is now. Edit a goal, or log anything that moved." },
  { id: "three", title: "Did today’s things move those goals?", help: "Edit the words if you need to. Add another if the day needs it. Mark done with the button or a swipe right. Swipe left to take an unfinished one to tomorrow." },
  { id: "marks", title: "Which of these happened today?" },
  { id: "got", title: "Where did the effort go?", help: "Choose up to three. Leave it empty if nothing stood out." },
  { id: "tomorrow", title: "What are tomorrow’s things?", help: "Each one can sit under a goal, so the next day has something to review. Linking is optional.", ph: "One thing" },
  { id: "feel", title: "How did today feel?", help: "Pick the one that fits the whole day. It is kept with the year." },
  { id: "line", title: "What moved today?", help: "One line on the goals, if something did. Skip this if nothing did.", ph: "The run happened. The draft went out.", optional: true },
];
export const EVENING_WORDS = {
  sleep: "How many hours did you sleep last night?", people: "Who was part of today?", noPlan: "You didn’t plan anything for today. That’s allowed.",
  states: { done: "Done", partly: "Partly", no: "Not today", moved: "Tomorrow" }, another: "Ask me something else", quiet: "Don’t ask this again", serves: "Part of",
  late: "You’re closing {weekday}. {weekday} stays open until six this evening.",
};

export const WEEK: Step[] = [
  { id: "look", title: "Your week", help: "The seven days together, before you write anything." },
  { id: "star", title: "Which line from this week do you want to keep?", help: "One from the week. It goes on to the month." },
  { id: "goals", title: "How did this week’s goals end?", help: "What you set, next to what happened. Then you can set the next ones." },
  { id: "see", title: "Looking at the week, what stands out?", help: "There is no right answer. A sentence is enough.", ph: "The good days had something in common" },
  { id: "block", title: "What got in the way?", help: "Then write what you’ll do if it happens again.", optional: true },
  { id: "energy", title: "What gave you energy, and what drained it?", help: "People, places, hours of the day.", optional: true },
  { id: "next", title: "What are next week’s three things?", help: "Small enough to finish by {end}." },
];
export const MONTH: Step[] = [
  { id: "look", title: "{month}, all of it" },
  { id: "star", title: "Which line was the month?", help: "The lines you kept, one from each week." },
  { id: "name", title: "Give the month a short name", help: "Two or three words. You’ll see it on your year.", ph: "Windows down" },
  { id: "matters", title: "How much does each part of life matter to you?", help: "You only do this once. After that you can change any of them when it changes." },
  { id: "areas", title: "How much of you did each part of life get this month?", help: "Rate each one. Leave alone any that don’t apply." },
  { id: "numbers", title: "Where do your numbers stand today?", help: "Fill in the ones you track. Leave the rest empty." },
  { id: "goals", title: "How did this month’s goals end?", help: "What you set, next to what happened. Then you can set the next ones." },
  { id: "keep", title: "What will you keep, stop, and start?", help: "One of each, or fewer." },
  { id: "next", title: "What are next month’s three things?" },
];
// The quarter takes its last month with it, so that month's own steps come first.
export const QUARTER: Step[] = [
  { id: "look", title: "These three months", help: "The quarter, before you write anything." },
  { id: "star", title: "Which line was {month}?", help: "The lines you kept, one from each week." },
  { id: "name", title: "Give {month} a short name", help: "Two or three words. You’ll see it on your year.", ph: "Windows down" },
  { id: "areas", title: "How much of you did each part of life get in {month}?" },
  { id: "numbers", title: "Where do your numbers stand today?" },
  { id: "goals", title: "How did this quarter’s goals end?", help: "What you set, next to what happened. Then you can set the next ones." },
  { id: "forecasts", title: "Did what you predicted actually happen?" },
  { id: "replay", title: "Take one decision apart", help: "One that mattered, whether or not it went well." },
  { id: "replay2", title: "What did you know, and what changes next time?" },
  { id: "things", title: "What are you still carrying?", help: "Ending something on purpose counts as finishing it." },
  { id: "moved", title: "What moved, and what will you drop?" },
  { id: "next", title: "What are next quarter’s three things?" },
];
// Extra screens when a review has taken smaller ones with it: next month's goals after a quarter, next week's after a month.
export const NEXT: Record<"week" | "month", Step> = {
  month: { id: "next-month", title: "And {next}, up to three", help: "You can leave this and do it on the Goals page." },
  week: { id: "next-week", title: "And next week, up to three", help: "Small enough to finish by {end}." },
};
export const CHECK: Record<"week" | "month", Step> = {
  month: { id: "goals-month", title: "How did this month’s goals end?", help: "What you set, next to what happened. Then you can set the next ones." },
  week: { id: "goals-week", title: "How did this week’s goals end?", help: "What you set, next to what happened. Then you can set the next ones." },
};
export const FIELDS = {
  week: {
    block: ["What got in the way", "Meetings that ran late"], then: ["If it happens again, I’ll", "leave at nine whatever’s being discussed"],
    gave: ["What gave you energy", "The long walk"], took: ["What drained it", "Two hours on messages I didn’t need to send"],
  },
  month: { keep: ["Keep", "Phone in the kitchen"], stop: ["Stop", "Late meetings"], start: ["Start", "Ringing before the deadline, not after"] },
  quarter: {
    title: ["Which decision?", "Saying yes when I was already full"], expected: ["What did you expect to happen?", ""], happened: ["What happened?", ""],
    knew: ["What did you know, and what were you guessing?", ""], difference: ["What made the difference?", ""], next: ["Next time, what stays the same and what changes?", ""],
    moved: ["What moved?", ""], instead: ["What got the time instead?", ""], drop: ["What will you drop?", ""],
  },
} as const;
export const FATES = [["keep", "Keep"], ["pause", "Pause"], ["hand", "Hand over"], ["end", "End it"]] as const;

// The Wrap. Card titles come from wrap(). These are the words around them.
export const WRAP_COPY = {
  open: "Open",
  today: "Open your {year} Wrap",
  ready: "The whole year in a few minutes.",
  needs: "It needs the whole year.",
  evenings: "evenings",
  title: "Your year’s title",
  placeholder: "The year of saying yes",
  thatWas: "That was {year}",
  save: "Save a picture to share",
  picture: "The picture shows your sky, the year and the number of evenings. It leaves out your words and names.",
  caption: "One ray for each. Out is better, in is harder.",
  close: "Close",
  back: "Back",
  next: "Next",
  finish: "Finish",
  month: "See this month",
  felt: "This is how it felt",
};

// Notifications. Nothing here says anything about the person: these show on a locked phone.
export const NUDGE: Record<Kind, { title: string; body: string }> = {
  day: { title: "Your evening is open", body: "Review today against the goals, then you’re done." },
  week: { title: "Your week is open", body: "Ten minutes to look back, then three things for next week." },
  month: { title: "Your month is open", body: "See it all in one place, and give it a name." },
  quarter: { title: "Your quarter is open", body: "Forty minutes, some time this week." },
  year: { title: "Your year is open", body: "It stays open until the end of January." },
};
