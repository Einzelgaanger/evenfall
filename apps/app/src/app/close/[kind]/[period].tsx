// The week, the month and the quarter. One question on a screen, on FlowShell, with the words from content.ts.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { addDays, AREAS, CHECK, checksFor, comingUp, digest, digestOf, factorsFor, FATES, feelWord, FIELDS, firstDay, folds, gathered, GOALS_COPY, goalLine, hours, lastDay, milestones, minutesUntil, MONTH, NEXT, nextPeriod, opensAt, PATTERN, patterns, percent, periodOf, PLAN, progress, QUARTER, reachedOn, REVIEW, signed, stateOf, SUPPORT, tonight, WEEK, WRAP_COPY, yearly, type Areas, type Forecast, type Goal, type GoalMark, type Kind, type Month as MonthRec, type Quarter, type Step, type Thing, type Week } from '@app/core';
import { FlowShell } from '@/ui/FlowShell';
import { Button, Chip, Chips, Field, Segments, T, tap } from '@/ui/bits';
import { leave } from '@/ui/leave';
import { Sky } from '@/ui/Sky';
import { Sun } from '@/ui/Sun';
import { LookContext, LOOKS } from '@/ui/theme';
import { clock, dayOf, long, monthName, nameOf, plural, short, until } from '@/ui/words';
import { dayNow, newId, useStore } from '@/store/store';

type DraftGoal = { text: string; type: Goal['measure']['type']; from: string; target: string; unit: string; parent: string };
type Draft = {
  star: string | null; see: string; block: string; then: string; gave: string; took: string;
  name: string; keep: string; stop: string; start: string; numbers: Record<string, string>; areas: Areas;
  marked: Record<string, 'carry' | 'done' | 'let' | null>; next: DraftGoal[];
  nextweek: DraftGoal[]; nextmonth: DraftGoal[];
  replay: Quarter['replay']; calls: Record<string, 'yes' | 'no' | 'later'>; fates: Record<string, string>;
  moved: string; instead: string; drop: string; fc: { text: string; chance: number }; rematter: boolean;
};
const emptyGoal = (): DraftGoal => ({ text: '', type: 'tick', from: '', target: '', unit: '', parent: '' });
const three = () => [emptyGoal(), emptyGoal(), emptyGoal()];
const UP: Record<string, Goal['kind'] | null> = { week: 'month', month: 'quarter', quarter: 'year', year: null };
const CHANCES = Array.from({ length: 19 }, (_, i) => 5 + i * 5);

export default function LongReview() {
  const { kind, period } = useLocalSearchParams<{ kind: string; period: string }>(), store = useStore();
  const k = kind as Exclude<Kind, 'day' | 'year'>, { book, me, put, now, done } = store, today = dayNow(now), w = Math.min(600, useWindowDimensions().width);
  const key = `draft/${k}/${period}` as const, [draft] = useState(() => store.local<{ d: Draft; step: number }>(key));
  const folded = folds(k, period, me), monthPeriod = k === 'quarter' ? periodOf('month', lastDay('quarter', period), me) : period;
  const lastMonth = book.months.at(-1);
  const [d, setD] = useState<Draft>(() => draft?.d ?? {
    star: null, see: '', block: '', then: '', gave: '', took: '', name: '', keep: '', stop: '', start: '', numbers: {}, rematter: false,
    areas: Object.fromEntries(Object.keys(AREAS).map((a) => [a, { matters: lastMonth?.areas[a]?.matters ?? null, got: null }])),
    marked: {}, next: three(), nextweek: three(), nextmonth: three(),
    replay: { title: '', expected: '', happened: '', knew: '', difference: '', next: '' }, calls: {}, fates: {},
    moved: '', instead: '', drop: '', fc: { text: '', chance: 70 },
  });
  const [step, setStep] = useState(draft?.step ?? 0), [shut, setShut] = useState(false);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (shut) return; const t = setTimeout(() => put([[key, { d, step }]]), 400); return () => clearTimeout(t); }, [d, step, shut, key, put]);
  const set = (x: Partial<Draft>) => setD((o) => ({ ...o, ...x }));
  const open = stateOf(k, period, now, me, done(k, period)) === 'open';
  const stars = useMemo(() => linesToKeep(book, k, period, monthPeriod, me), [book, k, period, monthPeriod, me]);
  const goals = book.goals.filter((g) => g.kind === k && g.period === period);
  const numbers = [...book.goals.filter((g) => g.kind === 'year' && g.period === today.slice(0, 4) && g.measure.type === 'number').map((g) => ({ id: g.id, name: g.text, last: g.log.at(-1)?.value ?? (g.measure.type === 'number' ? g.measure.from : 0) })), ...book.watches.filter((x) => !book.goals.some((g) => g.id.endsWith(x.id))).map((x) => ({ id: x.id, name: x.name, last: x.log.at(-1)?.value ?? 0 }))];
  const due = book.forecasts.filter((f) => !f.outcome && f.due <= lastDay(k === 'quarter' ? 'quarter' : k, period));
  const running = book.things.filter((t) => t.state === 'running' || t.state === 'stalled' || t.state === 'idea');
  const base: Step[] = (k === 'week' ? WEEK : k === 'month' ? MONTH : QUARTER).filter((s) => {
    if (s.id === 'star') return stars.length > 0;
    if (s.id === 'matters') return !book.months.length || d.rematter;
    if (s.id === 'numbers') return numbers.length > 0;
    if (s.id === 'forecasts') return due.length > 0;
    if (s.id === 'things') return running.length > 0;
    return true;
  });
  const lastBase = base[base.length - 1];
  const beforeNext = lastBase?.id === 'next' ? base.slice(0, -1) : base;
  const nextStep = lastBase?.id === 'next' ? lastBase : null;
  const steps = [...beforeNext, ...folded.map((f) => CHECK[f.kind]), ...(nextStep ? [nextStep] : []), ...folded.map((f) => NEXT[f.kind])];
  const s = steps[Math.min(step, steps.length - 1)], last = step === steps.length - 1;
  const weekEnd = folded.find((x) => x.kind === 'week')?.period ?? (k === 'week' ? period : null);
  const fill = (t: string) => t.replace('{month}', monthName(monthPeriod)).replace('{end}', weekEnd ? dayOf(addDays(weekEnd, 7)) : '').replace('{next}', monthName(nextPeriod('month', monthPeriod, me)));

  const go = () => {
    if (!last) return setStep(step + 1);
    finish();
  };
  const finish = () => {
    const rows: [string, unknown][] = [];
    const np = nextPeriod(k, period, me);
    const make = (g: DraftGoal, kind: Goal['kind'], per: string): Goal | null => {
      if (!g.text.trim()) return null;
      const measure: Goal['measure'] = g.type === 'tick' ? { type: 'tick' } : g.type === 'times' ? { type: 'times', target: Math.max(1, +g.target || 1) } : { type: 'number', from: +g.from || 0, target: +g.target || 0, unit: g.unit };
      return { id: newId(), text: g.text.trim(), kind, period: per, parent: g.parent || null, measure, log: [] };
    };
    d.next.forEach((g) => { const x = make(g, k, np); if (x) rows.push([`goal/${x.id}`, x]); });
    folded.forEach((f) => (f.kind === 'week' ? d.nextweek : d.nextmonth).forEach((g) => { const x = make(g, f.kind, nextPeriod(f.kind, f.period, me)); if (x) rows.push([`goal/${x.id}`, x]); }));
    const closing = [...goals, ...folded.flatMap((f) => book.goals.filter((g) => g.kind === f.kind && g.period === f.period))];
    closing.filter((g) => d.marked[g.id] === 'carry').forEach((g) => { const id = newId(); rows.push([`goal/${id}`, { ...g, id, period: nextPeriod(g.kind, g.period, me), log: g.measure.type === 'number' ? g.log.slice(-1) : [], parent: g.parent }]); });
    closing.filter((g) => d.marked[g.id] === 'done').forEach((g) => rows.push([`goal/${g.id}`, { ...g, log: [...g.log, { date: today, value: g.measure.type === 'number' ? (g.measure.target) : g.measure.type === 'times' ? Math.max(0, g.measure.target - progress(g, today).value) : 1 }] }]));
    closing.filter((g) => d.marked[g.id] === 'let').forEach((g) => rows.push([`goal/${g.id}`, { ...g, dropped: true }]));
    const marked = d.marked as Record<string, GoalMark>;
    const checksOf = (kind: Goal['kind'], per: string) => checksFor(book.goals.filter((g) => g.kind === kind && g.period === per), book.goals, book.days, today, marked);
    if (k === 'week') rows.push([`week/${period}`, { period, on: today, star: d.star, see: d.see.trim(), block: d.block.trim(), then: d.then.trim(), gave: d.gave.trim(), took: d.took.trim(), checks: checksOf('week', period) } satisfies Week]);
    folded.filter((f) => f.kind === 'week').forEach((f) => rows.push([`week/${f.period}`, { period: f.period, on: today, star: book.weeks.find((w) => w.period === f.period)?.star ?? d.star, see: book.weeks.find((w) => w.period === f.period)?.see ?? '', block: '', then: '', gave: '', took: '', checks: checksOf('week', f.period) } satisfies Week]));
    if (k === 'month' || k === 'quarter') {
      rows.push([`month/${monthPeriod}`, { period: monthPeriod, on: today, star: d.star, name: d.name.trim(), areas: d.areas, keep: d.keep.trim(), stop: d.stop.trim(), start: d.start.trim(), checks: checksOf('month', monthPeriod) } satisfies MonthRec]);
      Object.entries(d.numbers).forEach(([id, v]) => {
        if (v === '') return;
        const g = book.goals.find((x) => x.id === id), watch = book.watches.find((x) => x.id === id);
        if (g) rows.push([`goal/${g.id}`, { ...g, log: [...g.log, { date: today, value: +v }] }]);
        if (watch) rows.push([`watch/${watch.id}`, { ...watch, log: [...watch.log, { date: today, value: +v }] }]);
      });
    }
    if (k === 'quarter') {
      rows.push([`quarter/${period}`, { period, on: today, replay: d.replay, moved: d.moved.trim(), instead: d.instead.trim(), drop: d.drop.trim(), checks: checksOf('quarter', period) } satisfies Quarter]);
      due.forEach((f) => {
        const call = d.calls[f.id];
        if (call === 'yes' || call === 'no') rows.push([`forecast/${f.id}`, { ...f, outcome: call } satisfies Forecast]);
        if (call === 'later') rows.push([`forecast/${f.id}`, { ...f, due: lastDay('quarter', np) } satisfies Forecast]);
      });
      if (d.fc.text.trim()) { const id = newId(); rows.push([`forecast/${id}`, { id, text: d.fc.text.trim(), chance: d.fc.chance, made: today, due: lastDay('quarter', np), outcome: null } satisfies Forecast]); }
      running.forEach((t) => {
        const fate = d.fates[t.id];
        if (fate === 'end' || fate === 'hand') rows.push([`thing/${t.id}`, { ...t, state: 'stopped', end: today } satisfies Thing]);
        if (fate === 'pause') rows.push([`thing/${t.id}`, { ...t, state: 'stalled' } satisfies Thing]);
      });
    }
    rows.push([key, null]);
    put(rows); setShut(true);
  };

  if (shut || done(k, period)) return <Closed kind={k} period={period} />;
  if (!open) return <Locked kind={k} period={period} />;
  return (
    <FlowShell step={step} of={steps.length} title={fill(s.title)} help={s.help ? fill(s.help) : undefined} back={step ? 'Back' : 'Close'} onBack={() => (step ? setStep(step - 1) : leave())} next={last ? REVIEW[k].verb : 'Next'} onNext={go} later={leave}>
      {s.id === 'look' ? <Look kind={k} period={period} width={w - 40} today={today} /> : null}
      {s.id === 'star' ? <View accessibilityRole="radiogroup">{stars.map((day) => <Pressable key={day.date} accessibilityRole="radio" aria-checked={d.star === day.date} onPress={() => { tap(); set({ star: day.date }); }} style={{ flexDirection: 'row', gap: 12, paddingVertical: 12 }}>{me.hideFeel ? null : <Sun feel={day.feel} size={42} />}<View style={{ flex: 1 }}><T kind="line">{day.line}</T><T kind="small" soft>{long(day.date)}</T></View></Pressable>)}</View> : null}
      {s.id === 'goals' ? <GoalCheckList goals={goals} today={today} kind={k} marked={d.marked} onMark={(id, mark) => set({ marked: { ...d.marked, [id]: mark } })} /> : null}
      {s.id === 'goals-month' ? <GoalCheckList goals={book.goals.filter((g) => g.kind === 'month' && g.period === (folded.find((x) => x.kind === 'month')?.period ?? monthPeriod))} today={today} kind="month" marked={d.marked} onMark={(id, mark) => set({ marked: { ...d.marked, [id]: mark } })} /> : null}
      {s.id === 'goals-week' ? <GoalCheckList goals={book.goals.filter((g) => g.kind === 'week' && g.period === (folded.find((x) => x.kind === 'week')?.period ?? period))} today={today} kind="week" marked={d.marked} onMark={(id, mark) => set({ marked: { ...d.marked, [id]: mark } })} /> : null}
      {s.id === 'see' ? <See period={period} value={d.see} onChange={(see) => set({ see })} /> : null}
      {s.id === 'block' ? <View style={{ gap: 16 }}><T kind="strong">{FIELDS.week.block[0]}</T><Field multiline value={d.block} onChangeText={(block) => set({ block })} placeholder={FIELDS.week.block[1]} /><T kind="strong">{FIELDS.week.then[0]}</T><Field multiline value={d.then} onChangeText={(then) => set({ then })} placeholder={FIELDS.week.then[1]} /></View> : null}
      {s.id === 'energy' ? <View style={{ gap: 16 }}><T kind="strong">{FIELDS.week.gave[0]}</T><Field multiline value={d.gave} onChangeText={(gave) => set({ gave })} placeholder={FIELDS.week.gave[1]} /><T kind="strong">{FIELDS.week.took[0]}</T><Field multiline value={d.took} onChangeText={(took) => set({ took })} placeholder={FIELDS.week.took[1]} /></View> : null}
      {s.id === 'name' ? <View>{d.star ? <T kind="line" style={{ fontSize: 22, lineHeight: 30 }}>{book.days.find((x) => x.date === d.star)?.line}</T> : null}<Field big value={d.name} onChangeText={(name) => set({ name })} placeholder="Windows down" accessibilityLabel="The month’s name" style={{ marginTop: 18 }} /></View> : null}
      {s.id === 'matters' ? <Areas areas={d.areas} which="matters" onChange={(areas) => set({ areas })} /> : null}
      {s.id === 'areas' ? <View><Areas areas={d.areas} which="got" onChange={(areas) => set({ areas })} /><Button quiet style={{ alignSelf: 'flex-start', marginTop: 16 }} onPress={() => set({ rematter: true })}>Change how much they matter</Button></View> : null}
      {s.id === 'numbers' ? <View style={{ gap: 16 }}>{numbers.map((n) => <View key={n.id}><T kind="strong">{n.name}</T><Field value={d.numbers[n.id] ?? ''} onChangeText={(v) => set({ numbers: { ...d.numbers, [n.id]: v } })} keyboardType="numeric" placeholder={`Last time: ${n.last}`} /></View>)}</View> : null}
      {s.id === 'keep' ? <View style={{ gap: 16 }}>{(['keep', 'stop', 'start'] as const).map((x) => <View key={x}><T kind="strong">{FIELDS.month[x][0]}</T><Field multiline value={d[x]} onChangeText={(v) => set({ [x]: v })} placeholder={FIELDS.month[x][1]} /></View>)}</View> : null}
      {s.id === 'forecasts' ? <View>{due.map((f) => <View key={f.id} style={{ marginBottom: 18 }}><T kind="goal">{f.text}</T><T kind="small" soft>{`You said ${f.chance}%.`}</T><Segments label={f.text} options={[['yes', 'It happened'], ['no', 'It didn’t'], ['later', 'Not yet']]} value={d.calls[f.id] ?? null} onChange={(v) => set({ calls: { ...d.calls, [f.id]: v } })} /></View>)}</View> : null}
      {s.id === 'replay' ? <View style={{ gap: 16 }}>{(['title', 'expected', 'happened'] as const).map((x) => <View key={x}><T kind="strong">{FIELDS.quarter[x][0]}</T><Field multiline value={d.replay[x]} onChangeText={(v) => set({ replay: { ...d.replay, [x]: v } })} placeholder={FIELDS.quarter[x][1]} /></View>)}</View> : null}
      {s.id === 'replay2' ? <View style={{ gap: 16 }}>{d.replay.title ? <T>{d.replay.title}</T> : null}{(['knew', 'difference', 'next'] as const).map((x) => <View key={x}><T kind="strong">{FIELDS.quarter[x][0]}</T><Field multiline value={d.replay[x]} onChangeText={(v) => set({ replay: { ...d.replay, [x]: v } })} /></View>)}</View> : null}
      {s.id === 'things' ? <View>{running.map((t) => { const n = book.days.filter((x) => x.date >= firstDay('quarter', period) && x.date <= lastDay('quarter', period) && x.things.includes(t.id)).length; return <View key={t.id} style={{ marginBottom: 18 }}><T kind="goal">{t.name}</T><T kind="small" soft>{n ? `${plural(n, 'day')} this quarter` : 'No days this quarter'}</T><Segments label={t.name} options={FATES} value={(d.fates[t.id] as typeof FATES[number][0]) ?? null} onChange={(v) => set({ fates: { ...d.fates, [t.id]: v } })} /></View>; })}</View> : null}
      {s.id === 'moved' ? <View style={{ gap: 16 }}>{(['moved', 'instead', 'drop'] as const).map((x) => <View key={x}><T kind="strong">{FIELDS.quarter[x][0]}</T><Field multiline value={d[x]} onChangeText={(v) => set({ [x]: v })} /></View>)}</View> : null}
      {s.id === 'next' ? <GoalList list={d.next} kind={k} period={nextPeriod(k, period, me)} onChange={(next) => set({ next })} extra={k === 'quarter' ? d.fc : null} onFc={(fc) => set({ fc })} /> : null}
      {s.id === 'next-week' ? <GoalList list={d.nextweek} kind="week" period={nextPeriod('week', folded.find((x) => x.kind === 'week')!.period, me)} onChange={(nextweek) => set({ nextweek })} /> : null}
      {s.id === 'next-month' ? <GoalList list={d.nextmonth} kind="month" period={nextPeriod('month', folded.find((x) => x.kind === 'month')!.period, me)} onChange={(nextmonth) => set({ nextmonth })} /> : null}
      <Button quiet style={{ alignSelf: 'flex-start', marginTop: 26 }} onPress={() => router.push('/support')}>{SUPPORT.link}</Button>
    </FlowShell>
  );
}

function GoalCheckList({ goals, today, kind, marked, onMark }: { goals: Goal[]; today: string; kind: Goal['kind']; marked: Record<string, 'carry' | 'done' | 'let' | null>; onMark: (id: string, mark: 'carry' | 'done' | 'let' | null) => void }) {
  const { book } = useStore();
  if (!goals.length) return <T soft>{GOALS_COPY.noneSet.replace('{kind}', kind)}</T>;
  return <View>{goals.map((g) => {
    const p = progress(g, today), fed = checksFor([g], book.goals, book.days, today, {})[0];
    return <View key={g.id} style={{ paddingVertical: 12 }}>
      <T kind="goal">{g.text}</T>
      <T kind="small" soft>{goalLine(g, today)}</T>
      <T kind="small" soft>{fed.chosen ? GOALS_COPY.effort.replace('{done}', String(fed.done)).replace('{n}', String(fed.chosen)) : GOALS_COPY.noneEffort}</T>
      {['done', 'dropped'].includes(p.pace) ? null : <Chips style={{ marginTop: 8 }}>
        <Chip on={marked[g.id] === 'done'} onPress={() => onMark(g.id, marked[g.id] === 'done' ? null : 'done')}>{GOALS_COPY.markDone}</Chip>
        <Chip on={marked[g.id] === 'carry'} onPress={() => onMark(g.id, marked[g.id] === 'carry' ? null : 'carry')}>{GOALS_COPY.markCarry}</Chip>
        <Chip on={marked[g.id] === 'let'} onPress={() => onMark(g.id, marked[g.id] === 'let' ? null : 'let')}>{GOALS_COPY.markLet}</Chip>
      </Chips>}
    </View>;
  })}</View>;
}
function Look({ kind, period, width, today }: { kind: Exclude<Kind, 'day'>; period: string; width: number; today: string }) {
  const { book, me } = useStore(), { now, prev } = digestOf(book, kind, period, today), was = (x: string) => `Last ${kind}: ${x}`;
  const rated = book.days.filter((x) => x.closed && x.feel !== null), found = kind === 'month' && !me.hideFeel && rated.length >= PATTERN.evenings ? patterns(rated, factorsFor(book, rated)).slice(0, 2) : [];
  return (
    <View>
      {me.hideFeel ? <T kind="num" center>{now.evenings}</T> : <Sky days={book.days} from={firstDay(kind, period)} to={lastDay(kind, period)} today={today} width={width} big={String(now.evenings)} under={now.evenings === 1 ? 'evening' : 'evenings'} />}
      {now.best?.line ? <T center kind="small" soft>{`Best: ${kind === 'week' ? dayOf(now.best.date) : short(now.best.date)}. ${now.best.line}`}</T> : null}
      {kind === 'quarter' ? book.months.filter((m) => periodOf('quarter', m.period + '-01', me) === period).map((m) => { const g = digest(book, m.period + '-01', lastDay('month', m.period), today); return <View key={m.period} style={{ flexDirection: 'row', gap: 10, paddingVertical: 8 }}>{me.hideFeel ? null : <Sun feel={g.feel === null ? null : g.feel * 1.4} />}<View style={{ flex: 1 }}><T kind="strong">{`${monthName(m.period)}. ${m.name}`}</T>{m.star ? <T kind="line">{book.days.find((d) => d.date === m.star)?.line}</T> : null}</View>{me.hideFeel ? null : <T kind="small">{g.feel === null ? '–' : signed(g.feel)}</T>}</View>; }) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>{[...(me.hideFeel ? [] : [['How it felt', now.feel === null ? '–' : feelWord(now.feel), prev?.feel != null ? was(signed(prev.feel)) : '']]), [PLAN.doneRate, percent(now.three.rate), prev ? was(percent(prev.three.rate)) : ''], ['Sleep', hours(now.sleep), prev ? was(hours(prev.sleep)) : ''], [now.things[0] ? 'Most days went to' : 'Lines', now.things[0]?.name ?? String(now.lines.length), now.things[0] ? plural(now.things[0].days, 'day') : '']].map(([h, b, p]) => <View key={h} style={{ width: '50%', paddingVertical: 10 }}><T kind="small" soft>{h}</T><T kind="strong">{b}</T><T kind="small" soft>{p}</T></View>)}</View>
      {found.length ? <View style={{ marginTop: 22 }}><T kind="h2">What went with your better days</T>{found.map((p) => <View key={p.id} style={{ paddingVertical: 10 }}><T kind="strong">{p.name}</T><T kind="small" soft>{`${signed(p.withIt)} on ${p.nWith} days with it, ${signed(p.without)} on ${p.nWithout} without.`}</T></View>)}</View> : null}
    </View>
  );
}
function See({ period, value, onChange }: { period: string; value: string; onChange: (v: string) => void }) {
  const { book, now, me } = useStore(), { now: dig } = digestOf(book, 'week', period, dayNow(now));
  const days = (sign: 1 | -1) => { const rated = dig.days.filter((d) => d.feel !== null); if (!rated.length) return []; const e = sign > 0 ? Math.max(...rated.map((d) => d.feel!)) : Math.min(...rated.map((d) => d.feel!)); return rated.filter((d) => d.feel === e).map((d) => dayOf(d.date)); };
  const say = (x: string[]) => (x.length > 2 ? `${x.slice(0, -1).join(', ')} and ${x.at(-1)}` : x.join(' and '));
  return <View style={{ gap: 12 }}>{!me.hideFeel && dig.evenings > 2 && days(1)[0] !== days(-1)[0] ? <T>{`Best: ${say(days(1))}. Hardest: ${say(days(-1))}.`}</T> : null}<Field multiline value={value} onChangeText={onChange} placeholder="The good days had something in common" /></View>;
}
function Areas({ areas, which, onChange }: { areas: Areas; which: 'matters' | 'got'; onChange: (a: Areas) => void }) {
  return <View>{Object.entries(AREAS).map(([id, name]) => { const v = areas[id]?.[which] ?? null; return <View key={id} style={{ paddingVertical: 8, gap: 8 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><T>{name}</T><T kind="small">{v ?? '–'}</T></View><View style={{ flexDirection: 'row', gap: 4 }}>{Array.from({ length: 11 }, (_, n) => <Pressable key={n} accessibilityRole="button" accessibilityLabel={`${name}, ${n}`} onPress={() => onChange({ ...areas, [id]: { ...areas[id], [which]: n } })} style={{ flex: 1, minHeight: 44, height: 44, borderRadius: 4, backgroundColor: v !== null && n <= v ? LOOKS.dusk.fill : LOOKS.dusk.field, borderWidth: which === 'got' && areas[id]?.matters === n ? 2 : 0, borderColor: LOOKS.dusk.ink }} />)}</View></View>; })}</View>;
}
function GoalList({ list, kind, period, onChange, extra, onFc }: { list: DraftGoal[]; kind: Goal['kind']; period: string; onChange: (g: DraftGoal[]) => void; extra?: { text: string; chance: number } | null; onFc?: (f: { text: string; chance: number }) => void }) {
  const { book, me } = useStore(), up = UP[kind], parents = up ? book.goals.filter((g) => g.kind === up && g.period === periodOf(up, lastDay(kind, period), me) && !g.dropped) : [], have = book.goals.filter((g) => g.kind === kind && g.period === period && !g.dropped).length;
  const edit = (i: number, x: Partial<DraftGoal>) => onChange(list.map((g, k) => (k === i ? { ...g, ...x } : g)));
  if (have >= 3) return <T soft>Three at a time. Finish one or let one go to add another.</T>;
  return <View style={{ gap: 28 }}>{list.slice(0, 3 - have).map((g, i) => <View key={i} style={{ gap: 10 }}>
    <Field value={g.text} onChangeText={(text) => edit(i, { text })} placeholder={kind === 'week' ? 'Something you could finish in a week' : 'What do you want to be true?'} accessibilityLabel={`Goal ${i + 1}`} />
    {g.text ? <><Segments label="How you’ll know" options={[['tick', 'Done or not'], ['times', 'So many times'], ['number', 'Reach a number']]} value={g.type} onChange={(type) => edit(i, { type })} />
      {g.type === 'tick' ? null : <View style={{ flexDirection: 'row', gap: 8 }}>{g.type === 'number' ? <Field value={g.from} onChangeText={(from) => edit(i, { from })} placeholder="From" keyboardType="numeric" style={{ flex: 1 }} /> : null}<Field value={g.target} onChangeText={(target) => edit(i, { target })} placeholder={g.type === 'times' ? 'How many' : 'To'} keyboardType="numeric" style={{ flex: 1 }} />{g.type === 'number' ? <Field value={g.unit} onChangeText={(unit) => edit(i, { unit })} placeholder="Unit" style={{ flex: 1 }} /> : null}</View>}
      {parents.length ? <><T kind="small" soft>{PLAN.partHelp}</T><Chips>{parents.map((p) => <Chip key={p.id} on={g.parent === p.id} onPress={() => edit(i, { parent: g.parent === p.id ? '' : p.id })}>{p.text}</Chip>)}</Chips></> : null}
      {yearly.isAvoiding(g.text) ? <T kind="small" soft>This is phrased as something to avoid. What would you be doing instead?</T> : null}</> : null}
  </View>)}
    {extra && onFc ? <View style={{ gap: 10 }}><T kind="h2">And one forecast</T><T kind="small" soft>Something you’ll be able to check by the end of next quarter.</T><Field value={extra.text} onChangeText={(text) => onFc({ ...extra, text })} placeholder="Both late papers are in" /><T kind="small">{`How likely? ${extra.chance}%`}</T><Chips>{CHANCES.map((n) => <Chip key={n} on={extra.chance === n} onPress={() => onFc({ ...extra, chance: n })}>{`${n}%`}</Chip>)}</Chips></View> : null}
  </View>;
}
function linesToKeep(book: ReturnType<typeof useStore>['book'], kind: Exclude<Kind, 'day' | 'year'>, period: string, monthPeriod: string, me: { weekEnds: 0 | 1 | 2 | 3 | 4 | 5 | 6 }) {
  if (kind === 'week') return book.days.filter((d) => d.date >= firstDay('week', period) && d.date <= lastDay('week', period) && d.line);
  const from = firstDay('month', monthPeriod), to = lastDay('month', monthPeriod);
  const kept = book.weeks.filter((w) => w.period >= from && addDays(w.period, -6) <= to && w.star && w.star.startsWith(monthPeriod)).map((w) => book.days.find((d) => d.date === w.star)).filter((d): d is NonNullable<typeof d> => !!d);
  const extra = book.days.filter((d) => d.date >= from && d.date <= to && d.line && !book.weeks.some((w) => w.period >= d.date && addDays(w.period, -6) <= d.date));
  return [...kept, ...extra];
}
function Locked({ kind, period }: { kind: Kind; period: string }) {
  const { now, me, book } = useStore(), today = dayNow(now), open = opensAt(kind, period, me), st = stateOf(kind, period, now, me, false), g = kind === 'day' || kind === 'year' ? null : gathered(book, kind, period, today);
  return <LookContext.Provider value="dusk"><View style={{ flex: 1, backgroundColor: LOOKS.dusk.bg, padding: 24, justifyContent: 'center', gap: 12 }}><T kind="title">{nameOf(kind, period)}</T><T>{st === 'missed' ? 'This one closed. The numbers are still in Progress.' : `Opens ${short(open.date)} at ${clock(open.minutes)}.`}</T>{g ? <T kind="small" soft>{`${plural(g.evenings, 'evening')} so far.`}</T> : null}<Button onPress={leave}>Back</Button></View></LookContext.Provider>;
}
function Closed({ kind, period }: { kind: Kind; period: string }) {
  const { book, me, now, done } = useStore(), today = dayNow(now), w = Math.min(430, useWindowDimensions().width - 40);
  const range = kind === 'week' ? 'quarter' : 'year', per = periodOf(range, kind === 'week' || kind === 'day' ? period : lastDay(kind, period), me);
  const next = tonight(now, me, done).waiting.filter((x) => x.kind !== 'year')[0], up = comingUp(now, me).find((u) => u.kind !== 'day'), fresh = reachedOn(milestones(book, today), today).slice(0, 2);
  const title = REVIEW[kind].closed.replace('{month}', kind === 'month' ? monthName(period) : '').replace('{year}', period);
  const monthPeriod = kind === 'month' ? period : kind === 'quarter' ? periodOf('month', lastDay('quarter', period), me) : null;
  const monthClosed = !!monthPeriod && book.months.some((m) => m.period === monthPeriod);
  return <LookContext.Provider value="dusk"><View style={{ flex: 1, backgroundColor: LOOKS.dusk.bg, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 14 }}>{me.hideFeel ? null : <Sky days={book.days} from={firstDay(range, per)} to={lastDay(range, per)} today={today} width={w} readable={false} />}<T kind="title" center>{title}</T>{up ? <T center soft>{`Next to open: ${up.kind === 'week' ? 'the week' : up.kind === 'year' ? `the whole of ${up.period}` : nameOf(up.kind, up.period)}, in ${until(minutesUntil(now, up.opens))}.`}</T> : null}{fresh.map((m) => <T key={m.id} kind="strong" center>{m.name}</T>)}{monthClosed ? <Button quiet onPress={() => router.push({ pathname: '/month-wrap/[period]', params: { period: monthPeriod! } })}>{WRAP_COPY.month}</Button> : null}{next ? <><Button style={{ alignSelf: 'stretch', marginTop: 20 }} onPress={() => router.push({ pathname: '/close/[kind]/[period]', params: { kind: next.kind, period: next.period } })}>{REVIEW[next.kind].verb}</Button><Button quiet onPress={() => leave()}>Later</Button></> : <Button style={{ alignSelf: 'stretch', marginTop: 20 }} onPress={() => leave()}>Done for tonight</Button>}</View></LookContext.Provider>;
}
