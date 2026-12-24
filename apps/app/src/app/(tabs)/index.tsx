// Today. The dial, the week's and month's goals, the day's things, marks, and what opens next.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, between, changedGoals, comingUp, currentDay, dayScore, dueOn, evenings, feelWord, GOALS_COPY, heavySpell, HUB, livingGoals, minutesUntil, missingGoals, opensAt, PLAN, periodOf, pushTask, recordThree, REVIEW, SUPPORT, tonight, WRAP_COPY, writePlan, type Goal, type Task } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Chip, Chips, Section, T } from '@/ui/bits';
import { Dial, SkyGradient } from '@/ui/Dial';
import { GoalRow } from '@/ui/GoalRow';
import { PlanTomorrow, ThreeList } from '@/ui/Three';
import { Sun } from '@/ui/Sun';
import { useDesk, usePad } from '@/ui/layout';
import { useLook } from '@/ui/theme';
import { clock, dayOf, long, short, until } from '@/ui/words';
import { dayNow, isEvening, useStore } from '@/store/store';
import { closedIn, wrapYear } from '@/ui/wrapYear';
import { openYearIfSignedIn } from '@/site';

const ASK = { year: GOALS_COPY.year, quarter: GOALS_COPY.quarter, month: GOALS_COPY.month, week: GOALS_COPY.week } as const;
export default function Today() {
  const { now, me, book, done, day, put, local } = useStore(), pad = useSafeAreaInsets(), desk = useDesk(), side = usePad(), c = useLook();
  const evening = isEvening(now, me), date = dayNow(now), rec = day(date), week = periodOf('week', date, me), e = evenings(book.days, date, me.weekEnds);
  const owed = currentDay(now, me), yesterday = !evening && !done('day', owed) && owed !== date;
  const goals = book.goals.filter((g) => g.kind === 'week' && g.period === week);
  const monthGoals = book.goals.filter((g) => g.kind === 'month' && g.period === periodOf('month', date, me) && !g.dropped);
  const live = livingGoals(book.goals, date, me);
  const due = dueOn(date, me);
  const marks = book.marks.filter((m) => m.since <= date && !m.until), next = comingUp(now, me).filter((u) => u.kind !== 'day').slice(0, 2);
  const t = tonight(now, me, done), waiting = t.waiting.filter((w) => w.kind !== 'year'), wrap = wrapYear(now, me, date, (y) => closedIn(book.days, y));
  const [note, setNote] = useState('');
  const score = dayScore(rec.three);
  const open = (d: string) => router.push({ pathname: '/review/[date]', params: { date: d } });
  const first = me.joined === date && !rec.closed;
  const [title, sub] = rec.closed ? [`${dayOf(date)} reviewed`, score.planned ? GOALS_COPY.dayScore.replace('{done}', String(score.done)).replace('{planned}', String(score.planned)).replace('{toward}', String(score.toward)) : PLAN.below] : first && !evening ? ['Start with today', 'Your first one is open all day.'] : evening ? ['Your evening is open', `${REVIEW.day.minutes}. Review the goals, then set tomorrow.`] : [`Opens at ${clock(me.opens)}`, `In ${until(minutesUntil(now, opensAt('day', date, me)))}.`];
  const ago = memory(date, book.days);
  const waitingKinds = new Set(waiting.map((w) => w.kind));
  const lack = missingGoals(book.goals, date, me).find((kind) => due.includes(kind) && !waitingKinds.has(kind));
  const extra = (['quarter', 'year'] as Goal['kind'][]).filter((kind) => due.includes(kind));
  const LABEL = { week: GOALS_COPY.thisWeek, month: GOALS_COPY.thisMonth, quarter: GOALS_COPY.thisQuarter, year: GOALS_COPY.thisYear } as const;

  const tick = (task: Task) => {
    if (rec.closed) return;
    const state = task.state === 'done' ? null : 'done';
    const three: Task[] = rec.three.some((x) => x.id === task.id) ? rec.three.map((x): Task => (x.id === task.id ? { ...x, text: task.text, goal: task.goal, state } : x)) : task.text.trim() ? [...rec.three, { id: task.id, text: task.text.trim(), goal: task.goal, state }] : rec.three;
    put([[`day/${date}`, { ...rec, three }], ...changedGoals(book.goals, recordThree(book.goals, rec.three, three, date))]);
  };
  const push = (task: Task) => {
    const here = rec.three.some((x) => x.id === task.id) ? rec : writePlan(rec, [...rec.three, { ...task, state: task.state ?? null }]);
    const moved = pushTask(here, day(addDays(date, 1)), task.id);
    if (!moved) return;
    put([[`day/${date}`, moved.today], [`day/${addDays(date, 1)}`, moved.tomorrow], ...changedGoals(book.goals, recordThree(book.goals, rec.three, moved.today.three, date))]);
    setNote(moved.placed ? PLAN.pushed : PLAN.full);
  };
  const dial = (
    <View style={{ paddingTop: desk ? 0 : pad.top }}>
      <SkyGradient />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: side, paddingTop: 14 }}>
        <T kind="strong" style={{ fontSize: 16 }}>{long(date)}</T>
        {desk ? null : <Pressable accessibilityRole="button" accessibilityLabel="You and your settings" onPress={() => router.push('/you')} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: c.edge, alignItems: 'center', justifyContent: 'center' }}><T kind="strong">{(me.name[0] ?? '').toUpperCase()}</T></Pressable>}
      </View>
      <Dial minutes={now.minutes} opens={me.opens} evening={evening} closed={rec.closed} title={title} sub={sub} />
      <View style={{ flexDirection: 'row', paddingHorizontal: 14, paddingTop: 4 }}>
        {Array.from({ length: 7 }, (_, i) => addDays(week, i - 6)).map((d) => (
          <Pressable key={d} accessibilityRole="button" accessibilityLabel={`${long(d)}, ${day(d).closed ? (me.hideFeel ? 'closed' : feelWord(day(d).feel ?? 0)) : 'not closed'}`} onPress={() => day(d).closed ? router.push({ pathname: '/day/[date]', params: { date: d } }) : undefined} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 52 }}>
            {me.hideFeel ? <View style={{ width: 36, height: 36 }} /> : <Sun feel={day(d).closed ? day(d).feel : null} size={36} />}<T kind="small" soft={d !== date} style={[{ fontSize: 13.5 }, !evening && d !== date && { color: '#38575a' }]}>{dayOf(d)[0]}</T>
          </Pressable>
        ))}
      </View>
      <T center style={{ fontSize: 15, paddingTop: 8 }}>{e.week.kept ? 'This week is kept' : `${e.week.closed} closed this week, ${e.week.spare} to spare`}</T>
      {e.run > 1 ? <T center style={{ fontSize: 15 }}>{`${e.run} weeks kept in a row`}</T> : null}
      <View style={{ padding: side, gap: 10 }}>
        {(evening || first) && !rec.closed ? <Button onPress={() => open(date)}>{REVIEW.day.verb}</Button> : null}
        {yesterday ? <Button quiet onPress={() => open(owed)}>{`${dayOf(owed)} isn’t reviewed. You have until ${clock(me.opens)}`}</Button> : null}
        {waiting.map((w) => <Button key={w.kind} quiet={!(evening && rec.closed)} onPress={() => router.push({ pathname: '/close/[kind]/[period]', params: { kind: w.kind, period: w.period } })}>{`${REVIEW[w.kind].verb}. ${REVIEW[w.kind].minutes}`}</Button>)}
        {wrap.open ? <Button quiet={!(evening && rec.closed) || waiting.length > 0} onPress={() => router.push('/wrap')}>{WRAP_COPY.today.replace('{year}', String(wrap.year))}</Button> : null}
        <Button quiet onPress={() => void openYearIfSignedIn(() => router.push({ pathname: '/sign-in', params: { next: 'year' } }))}>{HUB.openYear}</Button>
      </View>
    </View>
  );
  const rest = (
    <View>
      {heavySpell(book, date) && (local<{ until: string }>('draft/quiet')?.until ?? '') <= date ? <Section title={SUPPORT.card.title} first><T soft>{SUPPORT.card.text}</T><Chips style={{ marginTop: 14 }}><Button quiet onPress={() => router.push('/support')}>{SUPPORT.card.see}</Button><Button quiet onPress={() => put([['draft/quiet', { until: addDays(date, 14) }]])}>{SUPPORT.card.hide}</Button></Chips></Section> : null}
      {lack ? <Section first={!heavySpell(book, date)}><T>{lack === 'year' ? ASK.year.replace('{year}', date.slice(0, 4)) : ASK[lack]}</T><T kind="small" soft style={{ marginTop: 6 }}>{GOALS_COPY.due.replace('{kind}', lack)}</T><Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => router.push('/goals')}>{GOALS_COPY.add}</Button></Section> : null}
      {!lack && !live.length ? <Section first={!(heavySpell(book, date) && (local<{ until: string }>('draft/quiet')?.until ?? '') <= date)}><T>{GOALS_COPY.noneToday}</T><Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => router.push('/goals')}>{GOALS_COPY.addGoal}</Button></Section> : null}
      {live.length ? <Section title={GOALS_COPY.thisWeek} first={!lack && !(heavySpell(book, date) && (local<{ until: string }>('draft/quiet')?.until ?? '') <= date)}>{goals.length ? goals.map((g, i) => <GoalRow key={g.id} goal={g} all={book.goals} today={date} first={!i} />) : <T soft>{GOALS_COPY.noneWeek}</T>}</Section> : null}
      {live.length ? <Section title={GOALS_COPY.thisMonth}>{monthGoals.length ? monthGoals.map((g, i) => <GoalRow key={g.id} goal={g} all={book.goals} today={date} first={!i} />) : <T soft>{GOALS_COPY.empty.replace('{kind}', 'month')}</T>}</Section> : null}
      {extra.map((kind) => { const list = book.goals.filter((g) => g.kind === kind && g.period === periodOf(kind, date, me)); return <Section key={kind} title={LABEL[kind]}>{list.length ? list.map((g, i) => <GoalRow key={g.id} goal={g} all={book.goals} today={date} first={!i} />) : <T soft>{GOALS_COPY.empty.replace('{kind}', kind)}</T>}</Section>; })}
      <Section title={PLAN.today}>
        <ThreeList date={date} closed={rec.closed} onTick={tick} onPush={push} />
        {note ? <T kind="small" soft style={{ marginTop: 8 }}>{note}</T> : null}
      </Section>
      <Section title={PLAN.tomorrow}><PlanTomorrow today={date} /></Section>
      {marks.length ? <Section title="Marks"><Chips style={{ marginTop: 8 }}>{marks.map((m) => { const n = between(book.days, addDays(week, -6), date).filter((x) => x.marks[m.id]).length; const on = !!rec.marks[m.id]; return <Chip key={m.id} on={on} onPress={() => { const { [m.id]: _, ...restMarks } = rec.marks; put([[`day/${date}`, { ...rec, marks: on ? restMarks : { ...rec.marks, [m.id]: 1 } }]]); }}>{`${m.name}, ${n} of ${m.perWeek}`}</Chip>; })}</Chips></Section> : null}
      <Section title="Opening next">{next.map((u) => <Pressable key={u.kind} accessibilityRole="button" onPress={() => u.kind === 'year' ? void openYearIfSignedIn(() => router.push({ pathname: '/sign-in', params: { next: 'year' } })) : router.push('/reviews')} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10 }}><View style={{ flex: 1 }}><T kind="goal">{REVIEW[u.kind].name}</T><T kind="small" soft>{`Opens ${short(u.opens.date)} at ${clock(u.opens.minutes)}.`}</T></View><T kind="strong" style={{ fontSize: 15 }}>{until(minutesUntil(now, u.opens))}</T></Pressable>)}</Section>
      {ago ? <Section title={ago.name}><Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/day/[date]', params: { date: ago.date } })}><T kind="line" style={{ fontSize: 20, lineHeight: 28, marginTop: 10 }}>{ago.line}</T><T kind="small" soft style={{ marginTop: 5 }}>{long(ago.date)}</T></Pressable></Section> : null}
    </View>
  );
  return (
    <Page look={evening ? 'dusk' : 'day'} flush>
      {desk ? <View style={{ flexDirection: 'row', minHeight: '100%' }}><View style={{ flex: 6, minWidth: 440 }}>{dial}</View><View style={{ flex: 6 }}>{rest}</View></View> : <>{dial}{rest}</>}
    </Page>
  );
}

function memory(date: string, days: { date: string; line: string; feel: number | null; closed: boolean }[]) {
  const y = `${+date.slice(0, 4) - 1}${date.slice(4)}`;
  const prevMonthEnd = addDays(date.slice(0, 8) + '01', -1);
  const m = prevMonthEnd.slice(0, 8) + date.slice(8);
  const monthOk = m.slice(0, 7) === prevMonthEnd.slice(0, 7) ? m : null;
  for (const [when, name] of [[y, 'A year ago'], [monthOk, 'A month ago']] as const) {
    if (!when) continue;
    for (const k of [0, -1, 1]) {
      const x = addDays(when, k), r = days.find((d) => d.date === x);
      if (r?.closed && r.line && (r.feel ?? -2) >= 0) return { name, date: x, line: r.line };
    }
  }
  return null;
}
