// Goals: daylight, because it looks ahead. Up to three at each level. The line on a bar is where you'd need to be today.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { addDays, daysBetween, family, firstDay, goalLine, GOALS_COPY, lastDay, missingGoals, periodOf, progress, pushTask, recordThree, changedGoals, writePlan, type Goal, type Task } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Section, Segments, T } from '@/ui/bits';
import { GoalForm } from '@/ui/GoalForm';
import { GoalRow } from '@/ui/GoalRow';
import { ThreeList } from '@/ui/Three';
import { useDesk, usePad } from '@/ui/layout';
import { useLook } from '@/ui/theme';
import { long, nameOf, plural, short } from '@/ui/words';
import { dayNow, useStore } from '@/store/store';

const TABS = [['day', 'Today'], ['week', 'Week'], ['month', 'Month'], ['quarter', 'Quarter'], ['year', 'Year']] as const;
type Tab = (typeof TABS)[number][0];
const ASK = { year: GOALS_COPY.year, quarter: GOALS_COPY.quarter, month: GOALS_COPY.month, week: GOALS_COPY.week } as const;
export default function Goals() {
  const { now, me, book } = useStore(), today = dayNow(now), desk = useDesk(), pad = usePad();
  const lack = missingGoals(book.goals, today, me)[0];
  const [tab, setTab] = useState<Tab>(lack ?? 'week'), [add, setAdd] = useState<Goal['kind'] | null>(null), [lit, setLit] = useState<string | null>(null);
  const g0 = lit ? book.goals.find((g) => g.id === lit) : null, ids = g0 ? family(g0, book.goals) : null;
  return (
    <View style={{ flex: 1 }}>
      <Page look="day" title={GOALS_COPY.title} lead={GOALS_COPY.lead}>
        {lack && !desk ? <View style={{ paddingHorizontal: pad, paddingBottom: 8 }}><T>{lack === 'year' ? ASK.year.replace('{year}', today.slice(0, 4)) : ASK[lack]}</T></View> : null}
        {desk ? <View style={{ flexDirection: 'row', paddingHorizontal: pad, paddingBottom: 40, gap: 26 }}>{[...TABS].reverse().map(([k]) => <View key={k} style={{ flex: 1, minWidth: 0 }}><Col kind={k} today={today} lit={ids} onLit={setLit} onAdd={setAdd} map /></View>)}</View> : <>
          <View style={{ paddingHorizontal: pad, paddingBottom: 12 }}><Segments label="Which goals" options={TABS} value={tab} onChange={setTab} /></View>
          <View style={{ paddingHorizontal: pad, paddingBottom: 20 }}><Col kind={tab} today={today} onAdd={setAdd} /></View>
          <Section title={`Last ${tab === 'day' ? 'week' : tab}`}><Last kind={tab === 'day' ? 'week' : tab} today={today} /></Section>
        </>}
      </Page>
      {add ? <GoalForm kind={add} period={periodOf(add, today, me)} onClose={() => setAdd(null)} /> : null}
    </View>
  );
}

function Col({ kind, today, lit, onLit, onAdd, map }: { kind: Tab; today: string; lit?: Set<string> | null; onLit?: (id: string | null) => void; onAdd: (k: Goal['kind']) => void; map?: boolean }) {
  const { me, book, day, put } = useStore(), c = useLook(), p = periodOf(kind, today, me), end = lastDay(kind, p), start = firstDay(kind, p), left = daysBetween(today, end), len = daysBetween(start, end) + 1;
  if (kind === 'day') {
    const rec = day(today);
    const tick = (t: Task) => { if (rec.closed) return; const state = t.state === 'done' ? null : 'done'; const next: Task[] = rec.three.some((x) => x.id === t.id) ? rec.three.map((x): Task => (x.id === t.id ? { ...x, text: t.text, goal: t.goal, state } : x)) : t.text.trim() ? [...rec.three, { id: t.id, text: t.text.trim(), goal: t.goal, state }] : rec.three; put([[`day/${today}`, { ...rec, three: next }], ...changedGoals(book.goals, recordThree(book.goals, rec.three, next, today))]); };
    const push = (t: Task) => { const here = rec.three.some((x) => x.id === t.id) ? rec : writePlan(rec, [...rec.three, { ...t, state: t.state ?? null }]); const moved = pushTask(here, day(addDays(today, 1)), t.id); if (moved) put([[`day/${today}`, moved.today], [`day/${addDays(today, 1)}`, moved.tomorrow], ...changedGoals(book.goals, recordThree(book.goals, rec.three, moved.today.three, today))]); };
    return <View style={{ borderTopWidth: map ? 2 : 0, borderColor: c.ink, paddingTop: map ? 12 : 0 }}>
      <T kind="h2">{map ? 'Today' : long(today)}</T>
      <T kind="small" soft>{rec.three.length ? `${rec.three.filter((t) => t.state === 'done').length} of ${rec.three.length} done` : 'Nothing planned'}</T>
      <Clock part={rec.three.length ? rec.three.filter((t) => t.state === 'done').length / rec.three.length : 0} />
      <ThreeList date={today} closed={rec.closed} onTick={tick} onPush={push} />
    </View>;
  }
  const gs = book.goals.filter((g) => g.kind === kind && g.period === p), open = gs.filter((g) => !['done', 'dropped'].includes(progress(g, today).pace));
  return <View style={{ borderTopWidth: map ? 2 : 0, borderColor: c.ink, paddingTop: map ? 12 : 0 }}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}><T kind="h2" style={{ flex: 1 }}>{kind === 'week' ? `Week to ${short(p)}` : nameOf(kind, p)}</T><T kind="small" soft>{left ? `${plural(left, 'day')} left` : 'Last day'}</T></View>
    <Clock part={(len - left) / len} />
    {gs.length ? gs.map((g, i) => <GoalRow key={g.id} goal={g} all={book.goals} today={today} first={!i} acts dim={!!lit && !lit.has(g.id)} lit={!!lit?.has(g.id)} onLit={onLit} />) : <T soft style={{ paddingVertical: 10 }}>{kind === 'year' ? ASK.year.replace('{year}', p) : ASK[kind]}</T>}
    {open.length < 3 ? <Button quiet style={{ alignSelf: 'flex-start', marginTop: 8 }} onPress={() => onAdd(kind)}>{GOALS_COPY.add}</Button> : <T kind="small" soft>{GOALS_COPY.three}</T>}
  </View>;
}
function Clock({ part }: { part: number }) {
  const c = useLook();
  return <View style={{ height: 4, borderRadius: 2, backgroundColor: c.track, marginTop: 14 }}><View style={{ height: 4, borderRadius: 2, width: `${Math.max(0, Math.min(1, part)) * 100}%`, backgroundColor: c.accent }} /></View>;
}
function Last({ kind, today }: { kind: Goal['kind']; today: string }) {
  const { me, book } = useStore(), prev = periodOf(kind, addDays(firstDay(kind, periodOf(kind, today, me)), -1), me), gs = book.goals.filter((g) => g.kind === kind && g.period === prev), end = lastDay(kind, prev);
  if (!gs.length) return <T soft>Nothing from before this one.</T>;
  return <View>{gs.map((g) => { const p = progress(g, addDays(end, 1)); return (
    <Pressable key={g.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/goal/[id]', params: { id: g.id } })} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, minHeight: 44 }}>
      <View style={{ flex: 1 }}><T kind="task">{g.text}</T><T kind="small" soft>{p.pace === 'done' ? 'Done' : p.pace === 'dropped' ? 'Let go' : goalLine(g, addDays(end, 1))}</T></View>
    </Pressable>); })}</View>;
}
