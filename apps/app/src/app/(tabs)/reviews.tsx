// Reviews: daily, weekly, monthly, quarterly, and the year, each in its own section.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { addDays, closesAt, digest, feelWord, firstDay, HUB, hours, lastDay, minutesUntil, opensAt, percent, periodOf, periodsWithDays, REVIEW, signed, stateOf, tonight, weekday, WRAP_COPY, type Kind } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Field, Section, Segments, T } from '@/ui/bits';
import { Sun } from '@/ui/Sun';
import { clock, long, nameOf, plural, short, until } from '@/ui/words';
import { dayNow, useStore } from '@/store/store';
import { useLook } from '@/ui/theme';
import { closedIn, wrapYear } from '@/ui/wrapYear';
import { openYearIfSignedIn } from '@/site';

const PAST = [['days', 'Days'], ['weeks', 'Weeks'], ['months', 'Months'], ['quarters', 'Quarters']] as const;
const FOR: Record<Kind, string> = { day: HUB.daily, week: HUB.weekly, month: HUB.monthly, quarter: HUB.quarterly, year: HUB.year };

export default function Reviews() {
  const { now, me, book, done, startOver, demo } = useStore(), today = dayNow(now), t = tonight(now, me, done), c = useLook();
  const [find, setFind] = useState(''), [past, setPast] = useState<(typeof PAST)[number][0]>('days'), [calBack, setCalBack] = useState(0);
  const wrap = wrapYear(now, me, today, (yr) => closedIn(book.days, yr)), y = wrap.year;
  const go = (kind: Kind, period: string) => kind === 'day' ? router.push({ pathname: '/review/[date]', params: { date: period } }) : kind === 'year' ? void openYearIfSignedIn(() => router.push({ pathname: '/sign-in', params: { next: 'year' } })) : router.push({ pathname: '/close/[kind]/[period]', params: { kind, period } });
  const q = find.trim().toLowerCase();
  const hits = q.length > 1 ? [
    ...book.days.filter((d) => (d.line + ' ' + (d.asked?.answer ?? '')).toLowerCase().includes(q)).map((d) => ({ key: d.date, line: d.line || d.asked?.answer || '', when: long(d.date), go: () => router.push({ pathname: '/day/[date]', params: { date: d.date } }) })),
    ...book.weeks.filter((w) => [w.see, w.block, w.then, w.gave, w.took].join(' ').toLowerCase().includes(q)).map((w) => ({ key: `w${w.period}`, line: w.see || w.block || w.gave, when: nameOf('week', w.period), go: () => {} })),
    ...book.months.filter((m) => [m.name, m.keep, m.stop, m.start].join(' ').toLowerCase().includes(q)).map((m) => ({ key: `m${m.period}`, line: m.name || m.keep, when: nameOf('month', m.period), go: () => {} })),
    ...book.quarters.filter((x) => [x.replay.title, x.replay.happened, x.moved, x.instead, x.drop].join(' ').toLowerCase().includes(q)).map((x) => ({ key: `q${x.period}`, line: x.replay.title || x.moved, when: nameOf('quarter', x.period), go: () => {} })),
  ].reverse() : [];
  return (
    <Page look="dusk" title={HUB.title} lead={HUB.lead}>
      {(['day', 'week', 'month', 'quarter', 'year'] as Kind[]).map((kind, i) => <KindSection key={kind} kind={kind} first={i === 0} today={today} openDay={t.day} dayOpen={t.dayState === 'open'} waiting={t.waiting} go={go} />)}
      {wrap.open ? <Section title={`Your ${y} Wrap`}><T soft>{WRAP_COPY.ready}</T><Button style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => router.push('/wrap')}>{WRAP_COPY.open}</Button></Section> : <Section title={`Your ${y} Wrap`}><T soft>{`Opens 31 Dec at ${clock(wrap.opens.minutes)}. ${WRAP_COPY.needs}`}</T></Section>}
      <Section title={HUB.past}>
        <Field label={HUB.find} value={find} onChangeText={setFind} accessibilityLabel={HUB.find} />
        {find.trim().length > 1 ? <View style={{ marginTop: 12 }}><T kind="small" soft>{plural(hits.length, 'match', 'matches')}</T>{hits.slice(0, 40).map((d) => <Pressable key={d.key} onPress={d.go} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}><T kind="line">{d.line}</T><T kind="small" soft>{d.when}</T></Pressable>)}</View> : <>
          <View style={{ marginTop: 14 }}><Segments label="Closed reviews" options={PAST} value={past} onChange={setPast} /></View>
          {past === 'days' ? <Calendar back={calBack} setBack={setCalBack} /> : <ClosedList kind={past.slice(0, -1) as 'week' | 'month' | 'quarter'} />}
        </>}
      </Section>
      {demo ? <Section><Button quiet onPress={() => void startOver()}>Leave the made-up year</Button></Section> : null}
    </Page>
  );
}

function KindSection({ kind, first, today, openDay, dayOpen, waiting, go }: { kind: Kind; first?: boolean; today: string; openDay: string; dayOpen: boolean; waiting: { kind: string; period: string }[]; go: (kind: Kind, period: string) => void }) {
  const { now, me, done } = useStore();
  const firstDayOpen = kind === 'day' && me.joined === today && !done('day', today);
  const period = kind === 'day' ? (dayOpen && openDay < today ? openDay : today) : periodOf(kind, today, me);
  const st = stateOf(kind, period, now, me, done(kind, period));
  const open = waiting.find((w) => w.kind === kind) ?? (kind === 'day' && (dayOpen || firstDayOpen) && !done('day', period) ? { kind, period } : null);
  const opens = opensAt(kind === 'day' ? 'day' : kind, kind === 'day' ? today : period, me);
  const status = open ? `${REVIEW[kind].minutes}. Open until ${short(closesAt(kind, open.period, me).date)}.`
    : kind === 'day' && done('day', today) ? HUB.closedToday
    : kind === 'day' ? HUB.opensToday.replace('{time}', clock(me.opens))
    : st === 'done' ? 'This one is closed.'
    : `${HUB.opens} ${short(opens.date)} at ${clock(opens.minutes)}. ${until(minutesUntil(now, opens))}.`;
  return (
    <Section title={REVIEW[kind].name} first={first}>
      <T soft>{FOR[kind]}</T>
      <T kind="small" soft style={{ marginTop: 8 }}>{kind === 'year' ? HUB.yearNow : status}</T>
      {kind === 'year' ? <Button style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => go('year', '')}>{HUB.openYear}</Button>
        : open ? <Button style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => go(kind, open.period)}>{REVIEW[kind].verb}</Button>
        : kind === 'day' ? null
        : <><T kind="small" soft style={{ marginTop: 8 }}>{nameOf(kind, period)}</T>{st === 'done' ? null : <T kind="small" soft style={{ marginTop: 4 }}>{HUB.waiting}</T>}</>}
    </Section>
  );
}

function Calendar({ back, setBack }: { back: number; setBack: (n: number) => void }) {
  const { book, me, now } = useStore(), today = dayNow(now), ps = periodsWithDays(book.days, 'month', me, today), at = Math.max(0, ps.length - 1 - back), p = ps[at] ?? today.slice(0, 7), from = `${p}-01`, to = lastDay('month', p), first = (me.weekEnds + 1) % 7, lead = (weekday(from) - first + 7) % 7, c = useLook();
  const cells: { d?: string }[] = [...Array.from({ length: 7 }, (_, i) => ({ d: `h${i}` })), ...Array.from({ length: lead }, () => ({}))];
  for (let d = from; d <= to; d = addDays(d, 1)) cells.push({ d });
  return <View style={{ maxWidth: 640, marginTop: 14 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Pressable accessibilityLabel="Earlier month" disabled={at === 0} onPress={() => setBack(back + 1)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: at === 0 ? 0.3 : 1 }}><T>‹</T></Pressable>
      <T kind="strong">{nameOf('month', p)}</T>
      <Pressable accessibilityLabel="Later month" disabled={at >= ps.length - 1} onPress={() => setBack(Math.max(0, back - 1))} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: at >= ps.length - 1 ? 0.3 : 1 }}><T>›</T></Pressable>
    </View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{cells.map((x, i) => {
      if (!x.d) return <View key={i} style={{ width: '14.28%', minHeight: 54 }} />;
      if (x.d.startsWith('h')) return <View key={x.d} style={{ width: '14.28%', alignItems: 'center' }}><T kind="small" soft>{['S', 'M', 'T', 'W', 'T', 'F', 'S'][(first + +x.d.slice(1)) % 7]}</T></View>;
      const r = book.days.find((d) => d.date === x.d), closed = !!r?.closed, future = x.d > today;
      const body = <>{me.hideFeel ? <View style={{ width: 34, height: 30 }} /> : <Sun feel={closed ? r!.feel : null} size={34} />}<T kind="small" style={{ opacity: future ? 0.6 : 1 }}>{+x.d.slice(8)}</T></>;
      return closed ? <Pressable key={x.d} accessibilityLabel={me.hideFeel ? long(x.d) : `${long(x.d)}, ${feelWord(r!.feel ?? 0)}`} onPress={() => router.push({ pathname: '/day/[date]', params: { date: x.d! } })} style={{ width: '14.28%', alignItems: 'center', paddingVertical: 4, borderWidth: x.d === today ? 1.5 : 0, borderColor: c.edge, borderRadius: 7 }}>{body}</Pressable> : <View key={x.d} style={{ width: '14.28%', alignItems: 'center', paddingVertical: 4, opacity: future ? 0.6 : 1, borderWidth: x.d === today ? 1.5 : 0, borderColor: c.edge, borderRadius: 7 }}>{body}</View>;
    })}</View>
  </View>;
}
function ClosedList({ kind }: { kind: 'week' | 'month' | 'quarter' }) {
  const { book, now, me } = useStore(), today = dayNow(now), list = (kind === 'week' ? book.weeks : kind === 'month' ? book.months : book.quarters).slice().reverse(), c = useLook();
  if (!list.length) return <T soft style={{ marginTop: 14 }}>{HUB.none}</T>;
  return <View style={{ marginTop: 8 }}>{list.map((e) => {
    const g = digest(book, firstDay(kind, e.period), lastDay(kind, e.period), today), line = 'star' in e && e.star ? book.days.find((d) => d.date === e.star)?.line : 'moved' in e ? e.moved : undefined;
    return <View key={e.period} style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>{me.hideFeel ? null : <Sun feel={g.feel === null ? null : g.feel * 1.3} />}<T kind="strong">{kind === 'week' ? short(e.period) : nameOf(kind, e.period)}</T>{me.hideFeel ? null : <T kind="small">{signed(g.feel ?? 0)}</T>}<T kind="small" soft>{percent(g.three.rate)}</T><T kind="small" soft>{hours(g.sleep)}</T><T kind="small" soft>{`${g.evenings} of ${g.possible}`}</T></View>
      {line || ('name' in e && e.name) ? <T kind="line" style={{ marginTop: 4 }}>{'name' in e && e.name ? `${e.name}. ` : ''}{line}</T> : <T kind="small" soft>No line kept</T>}
    </View>;
  })}</View>;
}
