// Progress: the sentence, the sky, the four numbers, and everything the evenings add up to.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { addDays, AREAS, daysBetween, digest, digestOf, factorsFor, feelWord, firstDay, headline, hours, lastDay, markWeeks, mean, milestones, nextPeriod, nextUp, PATTERN, patterns, percent, periodOf, periodsWithDays, signed, yearly, type Goal } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Section, Segments, T } from '@/ui/bits';
import { SkyGradient } from '@/ui/Dial';
import { GoalRow } from '@/ui/GoalRow';
import { Sky } from '@/ui/Sky';
import { Sun } from '@/ui/Sun';
import { Spark } from '@/ui/charts/Spark';
import { FeelChart } from '@/ui/charts/FeelChart';
import { WeekdayChart } from '@/ui/charts/WeekdayChart';
import { Dumbbell } from '@/ui/charts/Dumbbell';
import { NumberChart } from '@/ui/charts/NumberChart';
import { Counts } from '@/ui/charts/Counts';
import { Mile } from '@/ui/charts/Mile';
import { useInner, usePad, useWide } from '@/ui/layout';
import { useLook } from '@/ui/theme';
import { dayOf, MONTHS, nameOf, plural, short } from '@/ui/words';
import { dayNow, useStore } from '@/store/store';

const RANGES = [['week', 'Week'], ['month', 'Month'], ['quarter', 'Quarter'], ['year', 'Year']] as const;
export default function Progress() {
  const { now, me, book } = useStore(), today = dayNow(now), hide = !!me.hideFeel, [range, setRange] = useState<Goal['kind']>('month'), [back, setBack] = useState(0), [allMiles, setAllMiles] = useState(false);
  const wide = useWide(), pad = usePad(), inner = useInner(), c = useLook();
  const periods = periodsWithDays(book.days, range, me, today), at = Math.max(0, periods.length - 1 - back), period = periods[at], from = firstDay(range, period), to = lastDay(range, period), current = today <= to;
  const { now: d, prev } = digestOf(book, range, period, today), goals = book.goals.filter((g) => g.kind === range && g.period === period);
  const then = range === 'week' ? 'last week' : range === 'month' ? MONTHS[+addDays(from, -1).slice(5, 7) - 1] : range === 'quarter' ? 'last quarter' : 'last year';
  const by = current && prev ? `${then[0].toUpperCase()}${then.slice(1)} by now` : `${then[0].toUpperCase()}${then.slice(1)}`;
  const hist = periods.slice(Math.max(0, at - 7), at + 1).map((p) => digest(book, firstDay(range, p), lastDay(range, p), today));
  const title = range === 'week' ? (current ? 'This week' : nameOf('week', period)) : nameOf(range, period) + (current ? ' so far' : '');
  const inside = range === 'year' ? [`${d.evenings}`, `evenings in ${period}`] : range === 'month' ? [`${d.evenings}`, `${d.evenings === 1 ? 'evening' : 'evenings'} in ${MONTHS[+from.slice(5, 7) - 1]}`] : [`${d.evenings}`, d.evenings === 1 ? 'evening' : 'evenings'];
  const half = wide ? Math.min(560, (inner - 210) / 2) : inner - 40, twoThird = wide ? Math.min(900, (inner * 8) / 12 - 90) : inner - 40, third = wide ? (inner * 4) / 12 - 76 : inner - 40;
  const rated = book.days.filter((x) => x.closed && x.feel !== null).length, found = rated >= PATTERN.evenings ? patterns(book.days.filter((x) => x.closed), factorsFor(book, book.days.filter((x) => x.closed))) : [];
  const ms = milestones(book, today), got = ms.filter((m) => m.at).sort((a, b) => (a.at! < b.at! ? 1 : -1)), near = nextUp(ms, 3);
  const end = current ? today : to;
  return (
    <Page look="dusk" title={title} lead={headline(d, prev, range, goals, today)}>
      <View style={{ paddingHorizontal: pad, paddingBottom: 12, gap: 10, flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'stretch', justifyContent: 'space-between' }}>
        <View style={{ flex: wide ? undefined : 1, width: wide ? 420 : '100%' }}><Segments label="How much time to show" options={RANGES} value={range} onChange={(v) => { setRange(v); setBack(0); }} /></View>
        {wide ? <Arrows at={at} n={periods.length} period={period} kind={range} onBack={() => setBack(back + 1)} onFwd={() => setBack(Math.max(0, back - 1))} /> : null}
      </View>
      <View style={{ paddingTop: 10 }}>
        {hide ? null : <SkyGradient />}
        {wide ? null : <Arrows at={at} n={periods.length} period={period} kind={range} onBack={() => setBack(back + 1)} onFwd={() => setBack(Math.max(0, back - 1))} />}
        {hide ? <View style={{ paddingHorizontal: pad, paddingVertical: 18 }}><T kind="num">{inside[0]}</T><T kind="small" soft>{inside[1]}</T></View> : <Sky days={book.days} from={from} to={to} today={today} width={inner} big={inside[0]} under={inside[1]} />}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Stat name="Evenings closed" value={`${d.evenings}`} extra={`of ${d.possible}`} was={prev ? `${by}: ${prev.evenings} of ${prev.possible}` : ' '} spark={hist.length > 2 ? hist.map((x) => (x.possible ? x.evenings / x.possible : null)) : []} />
        <Stat name="The three, done" value={percent(d.three.rate)} was={prev?.three.rate != null ? `${by}: ${percent(prev.three.rate)}` : d.three.set ? `${d.three.done} of ${d.three.set}` : ' '} spark={hist.length > 2 ? hist.map((x) => x.three.rate) : []} right />
        {hide ? null : <Stat name="How it felt" value={d.feel === null ? '–' : feelWord(d.feel)} extra={d.feel === null ? '' : signed(d.feel)} was={prev?.feel != null ? `${by}: ${signed(prev.feel)}` : ' '} spark={hist.length > 2 ? hist.map((x) => (x.feel === null ? null : x.feel + 2)) : []} />}
        <Stat name="Sleep" value={hours(d.sleep)} was={prev?.sleep != null ? `${by}: ${hours(prev.sleep)}` : ' '} spark={hist.length > 2 ? hist.map((x) => x.sleep) : []} right={!hide} />
      </View>
      {hide ? null : range === 'quarter' || range === 'year' ? <View style={{ flexDirection: wide ? 'row' : 'column' }}>
        <Section title="How it felt"><T kind="small" soft>The average of each day and the six before it.</T><View style={{ marginTop: 16 }}><FeelChart book={book} from={from} to={to} today={today} width={twoThird} /></View></Section>
        <Section title="Your week’s shape"><WeekdayChart days={d.days} width={third} weekEnds={me.weekEnds} /></Section>
      </View> : null}
      <Section title={range === 'week' ? 'Day by day' : range === 'year' ? 'Month by month' : 'Week by week'}><Breakdown kind={range} period={period} end={end} /></Section>
      <View style={{ flexDirection: wide ? 'row' : 'column' }}>
        <View style={{ flex: 1 }}><Section title={range === 'week' ? 'This week’s goals' : range === 'month' ? 'The month’s goals' : range === 'quarter' ? 'The quarter’s goals' : 'The year’s goals'}>{goals.length ? goals.map((g, i) => <GoalRow key={g.id} goal={g} all={book.goals} today={today} first={!i} />) : <T soft>{`No goals were set for this ${range}.`}</T>}</Section></View>
        <View style={{ flex: 1 }}><Section title="Marks">{range === 'week' || range === 'month' ? <T kind="small" soft>One box for each day.</T> : <T kind="small" soft>One box for each week. Full means you met your number.</T>}<Marks kind={range} from={from} to={to} end={end} /></Section></View>
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column' }}>
        <View style={{ flex: 1 }}><Section title="What got your days">{d.things.length ? <>{hide ? null : <T kind="small" soft>The dot is how those days felt.</T>}<Counts rows={d.things.slice(0, 7)} hideFeel={hide} /></> : <T soft>What you pick when you close a day will show up here.</T>}</Section></View>
        <View style={{ flex: 1 }}><Section title="Who was in them">{d.people.length ? <Counts rows={d.people.slice(0, 7)} hideFeel={hide} /> : <T soft>Who you name in the evening will show up here.</T>}</Section></View>
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column' }}>
        {hide ? null : <View style={{ flex: 1 }}><Section title="What goes with your better days">{rated < PATTERN.evenings ? <><T kind="num">{rated}</T><T soft>{`of ${PATTERN.evenings} evenings. This opens at ${PATTERN.evenings}, because with fewer it would mostly be showing you luck.`}</T><View style={{ height: 8, borderRadius: 4, backgroundColor: c.track, marginTop: 12 }}><View style={{ height: 8, borderRadius: 4, width: `${(100 * rated) / PATTERN.evenings}%`, backgroundColor: c.fill }} /></View></> : found.length ? <><T kind="small" soft>{`Worked out from all ${rated} evenings.`}</T>{found.slice(0, 4).map((p) => <View key={p.id} style={{ paddingVertical: 13, borderTopWidth: 1, borderColor: c.line }}><T kind="strong">{p.name}</T><Dumbbell a={p.without} b={p.withIt} lo={-2} hi={2} width={half} /><T kind="small" soft>{`${signed(p.withIt)} on ${p.nWith} days with it, ${signed(p.without)} on ${p.nWithout} without.`}</T></View>)}<T kind="small" soft style={{ marginTop: 10 }}>This shows what goes together. It can’t tell you what causes what.</T></> : <T soft>Nothing stands out yet. That’s a real answer: it means nothing you track goes with your good or bad days clearly enough to be sure.</T>}</Section></View>}
        <View style={{ flex: 1 }}><Section title="Where you went"><Areas kind={range} period={period} width={half} /></Section></View>
      </View>
      <Numbers today={today} width={(half - (wide ? 40 : 0)) / (wide ? 2 : 1)} />
      <Section title="Milestones"><T kind="small" soft>{`${got.length} so far. They only ever get added.`}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 22, marginTop: 18 }}>{(allMiles ? got : got.slice(0, wide ? 7 : 6)).map((m) => <Mile key={m.id} m={m} />)}</View><T kind="strong" style={{ fontSize: 18, marginTop: 28 }}>Nearest</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 22, marginTop: 12 }}>{near.map((m) => <Mile key={m.id} m={m} />)}</View>{got.length > 6 ? <Button quiet style={{ alignSelf: 'flex-start', marginTop: 14 }} onPress={() => setAllMiles(!allMiles)}>{allMiles ? 'Show fewer' : `Show all ${got.length}`}</Button> : null}</Section>
    </Page>
  );
}

function Arrows({ at, n, period, kind, onBack, onFwd }: { at: number; n: number; period: string; kind: Goal['kind']; onBack: () => void; onFwd: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Earlier" disabled={at === 0} onPress={onBack} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: at === 0 ? 0.3 : 1 }}><T kind="strong">‹</T></Pressable>
      <T kind="small">{kind === 'week' ? `${short(firstDay('week', period))} to ${short(period)}` : nameOf(kind, period)}</T>
      <Pressable accessibilityRole="button" accessibilityLabel="Later" disabled={at >= n - 1} onPress={onFwd} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: at >= n - 1 ? 0.3 : 1 }}><T kind="strong">›</T></Pressable>
    </View>
  );
}
function Stat({ name, value, extra, was, spark, right }: { name: string; value: string; extra?: string; was: string; spark: (number | null)[]; right?: boolean }) {
  const c = useLook(), pad = usePad(), wide = useWide();
  return <View style={{ width: wide ? '25%' : '50%', paddingHorizontal: pad, paddingVertical: 17, borderTopWidth: 1, borderLeftWidth: wide || right ? 1 : 0, borderColor: c.line }}><T kind="small" soft>{name}</T><T kind="num" style={{ marginVertical: 3 }}>{value}{extra ? <T kind="small" soft>{` ${extra}`}</T> : null}</T><T kind="small" soft style={{ fontSize: 14 }}>{was}</T>{spark.length ? <View style={{ marginTop: 10 }}><Spark values={spark} /></View> : null}</View>;
}
function Breakdown({ kind, period, end }: { kind: Goal['kind']; period: string; end: string }) {
  const { book, me, now } = useStore(), today = dayNow(now), hide = !!me.hideFeel, from = firstDay(kind, period), c = useLook();
  if (kind === 'week') return <View>{Array.from({ length: Math.max(0, Math.min(7, daysBetween(from, end) + 1)) }, (_, i) => addDays(from, i)).map((d) => {
    const r = book.days.find((x) => x.date === d);
    if (!r?.closed) return <View key={d} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}>{hide ? null : <Sun feel={null} />}<T kind="strong" style={{ width: 90 }}>{dayOf(d)}</T><T kind="small" soft>{d === today ? 'Tonight' : 'Not closed'}</T></View>;
    const done = r.three.filter((t) => t.state === 'done').length;
    return <Pressable key={d} accessibilityRole="button" onPress={() => router.push({ pathname: '/day/[date]', params: { date: d } })} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>{hide ? null : <Sun feel={r.feel} />}<T kind="strong" style={{ width: 90 }}>{dayOf(d)}</T>{hide ? null : <T kind="small">{feelWord(r.feel ?? 0)}</T>}<T kind="small" soft>{r.three.length ? `${done} of ${r.three.length}` : '–'}</T><T kind="small" soft>{hours(r.sleep)}</T></View>
      {r.line ? <T kind="line" style={{ marginTop: 4, marginLeft: hide ? 0 : 52 }}>{r.line}</T> : <T kind="small" soft style={{ marginLeft: hide ? 0 : 52 }}>No line</T>}
    </Pressable>;
  })}</View>;
  const sub = kind === 'year' ? 'month' : 'week', rows: string[] = [];
  for (let p = periodOf(sub, from, me); firstDay(sub, p) <= end; p = nextPeriod(sub, p, me)) rows.push(p);
  return <View>{rows.reverse().map((p) => {
    const g = digest(book, firstDay(sub, p), lastDay(sub, p), end), e = (sub === 'week' ? book.weeks : book.months).find((x) => x.period === p), line = e?.star ? book.days.find((d) => d.date === e.star)?.line : undefined, name = sub === 'month' ? book.months.find((x) => x.period === p)?.name : undefined;
    return <View key={p} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>{hide ? null : <Sun feel={g.feel === null ? null : g.feel * (sub === 'month' ? 1.4 : 1.2)} />}<T kind="strong">{sub === 'week' ? short(p) : MONTHS[+p.slice(5, 7) - 1]}</T>{hide ? null : <T kind="small">{g.feel === null ? '–' : signed(g.feel)}</T>}<T kind="small" soft>{percent(g.three.rate)}</T><T kind="small" soft>{hours(g.sleep)}</T><T kind="small" soft>{`${g.evenings} of ${g.possible}`}</T></View>
      {line ? <T kind="line" style={{ marginTop: 4 }}>{name ? `${name}. ` : ''}{line}</T> : <T kind="small" soft>{lastDay(sub, p) >= today ? 'Still open' : 'No line kept'}</T>}
    </View>;
  })}</View>;
}
function Marks({ kind, from, to, end }: { kind: Goal['kind']; from: string; to: string; end: string }) {
  const { book, me, now } = useStore(), today = dayNow(now), c = useLook(), daily = kind === 'week' || kind === 'month', list = book.marks.filter((m) => m.since <= end);
  if (!list.length) return <T soft style={{ marginTop: 8 }}>Marks are things you want to do most weeks. Add up to seven.</T>;
  return <View style={{ gap: 16, marginTop: 14 }}>{list.map((m) => {
    const cells: { key: string; cls: 'met' | 'part' | 'not' | ''; p?: number }[] = [];
    let note = '';
    if (daily) {
      let n = 0;
      for (let d = from; d <= to; d = addDays(d, 1)) { const on = !!book.days.find((x) => x.date === d)?.marks[m.id]; if (on) n++; cells.push({ key: d, cls: d > end || d < m.since ? 'not' : on ? 'met' : '' }); }
      const aim = kind === 'week' ? m.perWeek : Math.round((m.perWeek * (daysBetween(from > m.since ? from : m.since, to) + 1)) / 7);
      note = `${n} of ${aim}`;
    } else {
      const first = periodOf('week', from, me), last = periodOf('week', to, me), k = Math.round(daysBetween(first, last) / 7) + 1, weekNow = periodOf('week', end, me), ws = markWeeks(m, book.days, last, k);
      let met = 0, all = 0;
      ws.forEach((x) => { const future = x.end > weekNow; if (x.count !== null && !future && x.end <= today) { all++; if (x.met) met++; } cells.push({ key: x.end, cls: x.count === null || future ? 'not' : x.met ? 'met' : 'part', p: Math.round((100 * (x.count ?? 0)) / m.perWeek) }); });
      note = `${met} of ${plural(all, 'week')}`;
    }
    return <View key={m.id}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T kind="strong" style={{ fontSize: 15.5 }}>{m.name}</T><T kind="small" soft>{note}</T></View><View accessible accessibilityLabel={`${m.name}: ${note}`} style={{ flexDirection: 'row', gap: 2, marginTop: 7 }}>{cells.map((x) => <View key={x.key} style={{ flex: 1, height: 22, borderRadius: 3, backgroundColor: x.cls === 'met' ? c.fill : x.cls === 'not' ? 'transparent' : c.track, borderWidth: x.cls === 'not' ? 1 : 0, borderColor: c.line, overflow: 'hidden' }}>{x.cls === 'part' ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${x.p ?? 0}%`, backgroundColor: c.fill }} /> : null}</View>)}</View></View>;
  })}</View>;
}
function Areas({ kind, period, width }: { kind: Goal['kind']; period: string; width: number }) {
  const { book, me } = useStore();
  const ms = book.months.filter((m) => kind === 'week' || kind === 'month' ? m.period <= period.slice(0, 7) : kind === 'year' ? m.period.startsWith(period) : periodOf('quarter', m.period + '-01', me) === period), use = kind === 'week' || kind === 'month' ? ms.slice(-1) : ms;
  if (!use.length) return <T soft>You rate these ten parts of life when you close a month.</T>;
  const rows = Object.entries(AREAS).map(([id, name]) => { const v = use.map((m) => m.areas[id]).filter(Boolean), got = mean(v.map((x) => x.got).filter((x): x is number => x !== null)), matters = v.at(-1)?.matters ?? null; return { name, got, matters, gap: got === null || matters === null ? null : got - matters }; }).filter((r) => r.gap !== null).sort((a, b) => a.gap! - b.gap!);
  const n = (x: number) => (Number.isInteger(x) ? x : x.toFixed(1));
  return <><T kind="small" soft>{use.length === 1 ? `From ${MONTHS[+use[0].period.slice(5, 7) - 1]}’s review.` : 'The average over the months you’ve closed.'} Widest gap first.</T>{rows.map((r) => <View key={r.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 }}><T style={{ width: 108 }}>{r.name}</T><Dumbbell a={r.matters!} b={r.got!} lo={0} hi={10} width={Math.max(110, width - 190)} /><T kind="small" style={{ width: 58, textAlign: 'right' }}>{`${n(r.got!)} of ${r.matters}`}</T></View>)}</>;
}
function Numbers({ today, width }: { today: string; width: number }) {
  const { book } = useStore(), y = today.slice(0, 4), a = `${y}-01-01`, b = `${y}-12-31`, yg = book.goals.filter((g) => g.kind === 'year' && g.period === y && g.measure.type === 'number');
  const list = [...yg.map((g) => ({ name: g.text, log: g.log, target: g.measure.type === 'number' ? g.measure.target : undefined, from: g.measure.type === 'number' ? g.measure.from : undefined, better: g.measure.type === 'number' && g.measure.target < g.measure.from ? 'down' as const : 'up' as const })), ...book.watches.filter((x) => !yg.some((g) => g.id.endsWith(x.id))).map((x) => ({ name: x.name, log: x.log, target: undefined, from: undefined, better: x.better }))].filter((x) => x.log.filter((e) => e.date <= today).length > 1);
  const fs = book.forecasts.filter((f) => f.due.slice(0, 4) === y), sc = yearly.scoreSentence(fs.map((f) => ({ chance: f.chance, outcome: f.outcome })));
  if (!list.length && !fs.length) return null;
  return (
    <View>
      {list.length ? <Section title="The numbers"><View style={{ gap: 26, marginTop: 8 }}>{list.map((x) => <NumberChart key={x.name} name={x.name} log={x.log} target={x.target} from={x.from} better={x.better} start={a} end={b} today={today} width={width} />)}</View></Section> : null}
      {fs.length ? <Section title="What you said would happen">{sc ? <T kind="small" soft>{sc}</T> : null}{[...fs].sort((a, b) => +!!b.outcome - +!!a.outcome || (a.due < b.due ? -1 : 1)).map((f) => <View key={f.id} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10 }}><T kind="strong" style={{ width: 58 }}>{`${f.chance}%`}</T><View style={{ flex: 1 }}><T kind="strong">{f.text}</T><T kind="small" soft>{f.outcome ? (f.outcome === 'yes' ? 'It happened' : 'It didn’t') : f.due <= today ? 'Due now' : `Due ${short(f.due)}`}</T></View></View>)}</Section> : null}
    </View>
  );
}
