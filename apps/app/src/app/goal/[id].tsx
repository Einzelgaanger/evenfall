import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { family, fedBy, goalLine, GOALS_COPY, ladder, progress } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Check, Field, Section, T } from '@/ui/bits';
import { GoalForm } from '@/ui/GoalForm';
import { BurnChart } from '@/ui/charts/BurnChart';
import { PaceMark, PACE } from '@/ui/GoalRow';
import { leave } from '@/ui/leave';
import { usePad } from '@/ui/layout';
import { long, nameOf, plural } from '@/ui/words';
import { dayNow, newId, useStore } from '@/store/store';

export default function GoalPage() {
  const { id } = useLocalSearchParams<{ id: string }>(), { book, now, put, logGoal } = useStore(), today = dayNow(now), pad = usePad();
  const g = book.goals.find((x) => x.id === id), [read, setRead] = useState(''), [toast, setToast] = useState(''), [edit, setEdit] = useState(false);
  if (!g) return <Page look="day"><View style={{ padding: 20 }}><Button quiet onPress={leave}>Back</Button><T>That goal isn’t here.</T></View></Page>;
  const p = progress(g, today), up = ladder(g, book.goals).slice(1), ids = family(g, book.goals), fed = fedBy(g, book.goals, book.days);
  const recent = book.days.flatMap((d) => d.three.filter((t) => t.goal && ids.has(t.goal) && t.state).map((t) => ({ ...t, date: d.date }))).reverse().slice(0, 6);
  const under = book.goals.filter((x) => x.parent === id);
  const open = !['done', 'dropped', 'missed'].includes(p.pace);
  const bump = () => {
    if (g.measure.type === 'number') { const v = +read; if (!Number.isFinite(v)) return; put([[`goal/${g.id}`, { ...g, log: [...g.log, { id: newId(), date: today, value: v }] }]]); setRead(''); }
    else if (g.measure.type === 'tick') put([[`goal/${g.id}`, { ...g, log: [...g.log, { date: today, value: 1 }] }]]);
    else logGoal(g.id, today);
  };
  return (
    <Page look="day">
      <View style={{ paddingHorizontal: pad, paddingTop: 12 }}>
        <Pressable accessibilityRole="button" onPress={leave} style={{ minHeight: 44, justifyContent: 'center' }}><T soft>Back</T></Pressable>
        <T kind="title">{g.text}</T>
        <T soft style={{ marginTop: 8 }}>{`${nameOf(g.kind, g.period)}. ${goalLine(g, today)}.`}</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 22 }}><View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}><PaceMark pace={p.pace} /><T>{PACE[p.pace]}</T></View><T kind="small" soft>{p.daysLeft ? `${plural(p.daysLeft, 'day')} left` : 'Over'}</T></View>
        {g.measure.type !== 'tick' ? <View style={{ marginTop: 12 }}><BurnChart goal={g} today={today} width={Math.min(600, 900)} /><T kind="small" soft>Dashed grey: a steady pace.{p.projected !== null && p.daysLeft ? ' Dotted: where you’re heading.' : ''}</T></View> : null}
      </View>
      {up.length ? <Section title="What it’s part of">{up.map((x) => <Pressable key={x.id} onPress={() => router.push({ pathname: '/goal/[id]', params: { id: x.id } })} style={{ paddingVertical: 10 }}><T kind="goal">{x.text}</T><T kind="small" soft>{`${nameOf(x.kind, x.period)}. ${goalLine(x, today)}`}</T></Pressable>)}</Section> : null}
      {under.length ? <Section title="Smaller goals inside it">{under.slice(-5).reverse().map((x) => <Pressable key={x.id} onPress={() => router.push({ pathname: '/goal/[id]', params: { id: x.id } })} style={{ paddingVertical: 10 }}><T kind="goal">{x.text}</T><T kind="small" soft>{`${nameOf(x.kind, x.period)}. ${goalLine(x, today)}`}</T></Pressable>)}</Section> : null}
      <Section title="From your days"><T kind="small" soft>{fed.chosen ? GOALS_COPY.effort.replace('{done}', String(fed.done)).replace('{n}', String(fed.chosen)) : GOALS_COPY.noneEffort}</T>{recent.map((t) => <View key={t.id + t.date} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10 }}><Check state={t.state} /><View style={{ flex: 1 }}><T kind="task">{t.text}</T><T kind="small" soft>{long(t.date)}</T></View></View>)}</Section>
      {open ? <View style={{ padding: pad, gap: 10 }}>
        {g.measure.type === 'number' ? <Field label="The number today" value={read} onChangeText={setRead} keyboardType="numeric" placeholder={g.log.length ? String(g.log[g.log.length - 1].value) : String(g.measure.from)} accessibilityLabel="The number today" /> : null}
        <Button onPress={bump}>{g.measure.type === 'times' ? 'Add one' : g.measure.type === 'tick' ? 'Mark it done' : 'Update the number'}</Button>
        <Button quiet onPress={() => setEdit(true)}>{GOALS_COPY.edit}</Button>
        <Button quiet onPress={() => { put([[`goal/${g.id}`, { ...g, dropped: true }]]); setToast('Let go. That counts as finishing it.'); }}>Let it go</Button>
        {toast ? <T center>{toast}</T> : null}
      </View> : <View style={{ padding: pad }}><Button quiet onPress={() => setEdit(true)}>{GOALS_COPY.edit}</Button></View>}
      {edit ? <GoalForm kind={g.kind} period={g.period} goal={g} onClose={() => setEdit(false)} /> : null}
    </Page>
  );
}
