// Reviewing a day. Goals first, then what got done, then tomorrow. The words come from @app/core, content.ts.
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { addDays, between, changedGoals, dayScore, EVENING, EVENING_WORDS as W, FEELS, firstDay, GOALS_COPY, hours, lastDay, livingGoals, milestones, periodOf, PLAN, PLAN_MAX, progress, pushTask, reachedOn, recordThree, REVIEW, SUPPORT, type Day, type Goal, type Person, type Task } from '@app/core';
import { FlowShell } from '@/ui/FlowShell';
import { Button, Check, Chip, Chips, Field, T, tap } from '@/ui/bits';
import { GoalForm } from '@/ui/GoalForm';
import { GoalRow } from '@/ui/GoalRow';
import { ReviewThree } from '@/ui/Three';
import { leave } from '@/ui/leave';
import { Sky } from '@/ui/Sky';
import { Sun } from '@/ui/Sun';
import { LookContext, LOOKS, useLook } from '@/ui/theme';
import { dayOf, plural } from '@/ui/words';
import { dayNow, newId, useStore } from '@/store/store';
import { allowReminders } from '@/reminders';

type Next = { id: string; text: string; goal: string | null; moves?: number };
export default function CloseTheDay() {
  const { date } = useLocalSearchParams<{ date: string }>(), store = useStore(), { book, me, put, now } = store, was = store.day(date), w = Math.min(600, useWindowDimensions().width);
  const key = `draft/day/${date}` as const, [draft] = useState(() => store.local<{ d: Day; next: Next[]; step: number }>(key)); // left halfway? carry on from there
  const [d, setD] = useState<Day>(() => { const start = draft?.d ?? was; const three = [...start.three]; while (three.length < 3) three.push({ id: newId(), text: '', goal: null, state: null }); return { ...start, three }; }), [step, setStep] = useState(draft?.step ?? 0), [shut, setShut] = useState(false);
  const [next, setNext] = useState<Next[]>(() => { if (draft?.next?.length) return draft.next; const p = store.day(addDays(date, 1)).three; const rows = p.map((t) => ({ id: t.id, text: t.text, goal: t.goal, ...(t.moves && { moves: t.moves }) })); while (rows.length < 3) rows.push({ id: newId(), text: '', goal: null }); return rows; });
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (shut) return; const t = setTimeout(() => put([[key, { d, next, step }]]), 400); return () => clearTimeout(t); }, [d, next, step, shut, key, put]);
  const set = (x: Partial<Day>) => setD((o) => ({ ...o, ...x }));
  const marks = book.marks.filter((m) => m.since <= date && !m.until), things = book.things.filter((t) => t.state !== 'finished' && t.state !== 'stopped');
  const goals = livingGoals(book.goals, date, me), weekGoals = goals.filter((g) => g.kind === 'week'), monthGoals = goals.filter((g) => g.kind === 'month');
  const score = dayScore(d.three);
  const steps = EVENING.filter((s) => (s.id === 'marks' ? marks.length > 0 : true)), at = Math.min(step, steps.length - 1), s = steps[at], last = at === steps.length - 1;
  const nextDate = addDays(date, 1), upcoming = livingGoals(book.goals, nextDate, me).filter((g) => !['done', 'dropped'].includes(progress(g, date).pace));
  const week = periodOf('week', date, me);
  const carry = (task: Task) => {
    const tomorrow: Day = { ...store.day(nextDate), date: nextDate, three: next.filter((t) => t.text.trim()).map((t) => ({ id: t.id, text: t.text, goal: t.goal, state: null, ...(t.moves && { moves: t.moves }) })) };
    const moved = pushTask({ ...d, date, closed: false }, tomorrow, task.id, true);
    if (!moved) return;
    set({ three: moved.today.three });
    setNext(() => { const rows = moved.tomorrow.three.map((t) => ({ id: t.id, text: t.text, goal: t.goal, ...(t.moves && { moves: t.moves }) })); for (const t of next) if (!rows.some((x) => x.id === t.id) && !t.text.trim()) rows.push(t); while (rows.length < 3) rows.push({ id: newId(), text: '', goal: null }); return rows.slice(0, PLAN_MAX); });
  };

  const go = () => {
    if (s.id === 'three') { // anything left unsaid counts as not today, and what moves goes to the bottom of tomorrow
      const three = d.three.filter((t) => t.text.trim()).map((t) => ({ ...t, text: t.text.trim(), state: t.state ?? ('no' as const) })); set({ three });
      setNext((n) => three.filter((t) => t.state === 'moved' && !n.some((x) => x.text === t.text)).reduce((list, t) => { const i = list.map((x) => !x.text.trim()).lastIndexOf(true); if (i >= 0) return list.map((x, k) => (k === i ? { ...x, text: t.text, goal: t.goal, moves: (t.moves ?? 0) + 1 } : x)); return list.length < PLAN_MAX ? [...list, { id: t.id, text: t.text, goal: t.goal, moves: (t.moves ?? 0) + 1 }] : list; }, n));
    }
    if (!last) return setStep(at + 1);
    const day: Day = { ...d, closed: true, three: d.three.filter((t) => t.text.trim()).map((t) => ({ ...t, text: t.text.trim() })), line: d.line.trim(), asked: d.asked };
    const plan: Task[] = next.filter((t) => t.text.trim()).map((t) => ({ id: t.id, text: t.text.trim(), goal: t.goal, state: null, ...(t.moves && { moves: t.moves }) }));
    put([[`day/${date}`, day], [`day/${addDays(date, 1)}`, { ...store.day(addDays(date, 1)), three: plan }], ...changedGoals(book.goals, recordThree(book.goals, was.three, day.three, date)), [key, null]]);
    setShut(true); void allowReminders();
  };

  if (shut) return <Closed date={date} width={Math.min(430, w - 40)} today={dayNow(now)} first={next.find((t) => t.text.trim())?.text ?? ''} score={dayScore({ ...d, three: d.three.map((t) => ({ ...t, state: t.state ?? 'no' })) }.three)} />;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlowShell key={s.id} step={at} of={steps.length} title={s.id === 'feel' && me.hideFeel ? W.sleep : s.title} help={s.id === 'feel' && me.hideFeel ? undefined : s.help} back={at ? 'Back' : 'Close'} onBack={() => (at ? setStep(at - 1) : leave())} next={last ? REVIEW.day.verb : 'Next'} onNext={go} ready={s.id !== 'feel' || d.feel !== null || !!me.hideFeel}>
        {s.id === 'goals' ? <View style={{ gap: 8 }}>
          {goals.length ? <>
            {weekGoals.length ? <View><T kind="small" soft>{GOALS_COPY.thisWeek}</T>{weekGoals.map((g, i) => <View key={g.id}><GoalRow goal={g} all={book.goals} today={date} first={!i} acts /><Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => setEditGoal(g)}>{GOALS_COPY.edit}</Button></View>)}</View> : null}
            {monthGoals.length ? <View><T kind="small" soft>{GOALS_COPY.thisMonth}</T>{monthGoals.map((g, i) => <View key={g.id}><GoalRow goal={g} all={book.goals} today={date} first={!i} acts /><Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => setEditGoal(g)}>{GOALS_COPY.edit}</Button></View>)}</View> : null}
          </> : <View style={{ gap: 14 }}><T soft>{GOALS_COPY.noneToday}</T><Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => router.push('/goals')}>{GOALS_COPY.addGoal}</Button></View>}
        </View> : null}
        {s.id === 'feel' ? <View style={{ gap: 30 }}>
          {me.hideFeel ? null : <View style={{ flexDirection: 'row', gap: 4 }} accessibilityRole="radiogroup">{FEELS.map((f) => <Pick key={f.v} on={d.feel === f.v} onPress={() => set({ feel: f.v })}><Sun feel={f.v} size={66} /><T kind="small" center style={{ color: LOOKS.dusk.ink }}>{f.name}</T></Pick>)}</View>}
          <View style={{ gap: 8 }}><T kind="strong">{W.sleep}</T><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Button quiet onPress={() => set({ sleep: Math.max(0, (d.sleep ?? 7.25) - 0.25) })}>−</Button><T kind="num" center style={{ flex: 1 }}>{hours(d.sleep)}</T><Button quiet onPress={() => set({ sleep: Math.min(14, (d.sleep ?? 6.75) + 0.25) })}>+</Button></View></View>
          {d.feel === -2 ? <Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => router.push('/support')}>{SUPPORT.link}</Button> : null}
        </View> : null}
        {s.id === 'three' ? <View style={{ gap: 24 }}>
          <T soft>{score.planned ? GOALS_COPY.dayScore.replace('{done}', String(score.done)).replace('{planned}', String(score.planned)).replace('{toward}', String(score.toward)) : GOALS_COPY.dayScoreNone}</T>
          <ReviewThree three={d.three} goals={goals.map((g) => ({ id: g.id, text: g.text }))} onChange={(three) => set({ three })} onPush={carry} />
        </View> : null}
        {s.id === 'marks' ? <View>{marks.map((m) => { const on = !!d.marks[m.id], n = between(book.days, addDays(week, -6), date).filter((x) => x.date !== date && x.marks[m.id]).length + (on ? 1 : 0); return <Pressable key={m.id} accessibilityRole="checkbox" aria-checked={on} onPress={() => { tap(); const { [m.id]: _, ...rest } = d.marks; set({ marks: on ? rest : { ...d.marks, [m.id]: 1 } }); }} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 14 }}><Check state={on ? 'done' : null} size={30} /><T style={{ flex: 1, fontSize: 18 }}>{m.name}</T><T kind="small" soft>{`${n} of ${m.perWeek} this week`}</T></Pressable>; })}</View> : null}
        {s.id === 'got' ? <View style={{ gap: 30 }}>
          <Chips>{things.map((t) => { const on = d.things.includes(t.id); return <Chip key={t.id} on={on} onPress={() => set({ things: on ? d.things.filter((x) => x !== t.id) : d.things.length < 3 ? [...d.things, t.id] : d.things })}>{t.name}</Chip>; })}</Chips>
          <View style={{ gap: 14 }}><T kind="h2" style={{ fontSize: 24, lineHeight: 29 }}>{W.people}</T><Chips>{book.people.map((p) => { const on = d.people.includes(p.id); return <Chip key={p.id} on={on} onPress={() => set({ people: on ? d.people.filter((x) => x !== p.id) : [...d.people, p.id] })}>{p.name}</Chip>; })}</Chips><AddPerson onAdd={(name) => { const p: Person = { id: newId(), name, want: null }; put([[`person/${p.id}`, p]]); set({ people: [...d.people, p.id] }); }} /></View>
        </View> : null}
        {s.id === 'line' ? <Field multiline value={d.line} onChangeText={(line) => set({ line })} placeholder={s.ph} accessibilityLabel={s.title} /> : null}
        {s.id === 'tomorrow' ? <View style={{ gap: 20 }}>{upcoming.length ? <T kind="small" soft>{PLAN.partHelp}</T> : null}{next.map((t, i) => { const edit = (x: Partial<Next>) => setNext(next.map((o, k) => (k === i ? { ...o, ...x } : o))); return <View key={t.id} style={{ gap: 9 }}><Field big label={PLAN.labels[i] ?? PLAN.another} value={t.text} onChangeText={(text) => edit({ text })} accessibilityLabel={`Thing ${i + 1} for tomorrow`} />{t.text && upcoming.length ? <Chips>{upcoming.map((g) => <Chip key={g.id} on={t.goal === g.id} onPress={() => edit({ goal: t.goal === g.id ? null : g.id })}>{g.text}</Chip>)}</Chips> : null}</View>; })}{next.length < PLAN_MAX ? <Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => setNext([...next, { id: newId(), text: '', goal: null }])}>{PLAN.add}</Button> : null}</View> : null}
      </FlowShell>
      {editGoal ? <GoalForm kind={editGoal.kind} period={editGoal.period} goal={editGoal} onClose={() => setEditGoal(null)} /> : null}
    </KeyboardAvoidingView>
  );
}
function Pick({ on, onPress, children }: { on: boolean; onPress: () => void; children: React.ReactNode }) {
  const c = useLook();
  return <Pressable accessibilityRole="radio" aria-checked={on} onPress={() => { tap(); onPress(); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, borderWidth: 2, borderColor: on ? c.accent : 'transparent', backgroundColor: on ? c.field : 'transparent' }}>{children}</Pressable>;
}
function AddPerson({ onAdd }: { onAdd: (name: string) => void }) {
  const [name, setName] = useState('');
  return <Field value={name} onChangeText={setName} onSubmitEditing={() => { if (name.trim()) { onAdd(name.trim()); setName(''); } }} placeholder="Someone else" accessibilityLabel="Add someone" returnKeyType="done" />;
}
function Closed({ date, width, today, first, score }: { date: string; width: number; today: string; first: string; score: ReturnType<typeof dayScore> }) {
  const { book, me } = useStore(), n = book.days.filter((x) => x.closed).length, month = periodOf('month', date, me), fresh = reachedOn(milestones(book, today), date).slice(0, 2);
  return (
    <LookContext.Provider value="dusk">
      <View style={{ flex: 1, backgroundColor: LOOKS.dusk.bg, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 14 }}>
        {me.hideFeel ? null : <Sky days={book.days} from={firstDay('month', month)} to={lastDay('month', month)} today={today} width={width} readable={false} />}
        <T kind="title" center>{REVIEW.day.closed.replace('{weekday}', dayOf(date))}</T>
        <T center>{score.planned ? GOALS_COPY.dayScore.replace('{done}', String(score.done)).replace('{planned}', String(score.planned)).replace('{toward}', String(score.toward)) : GOALS_COPY.dayScoreNone}</T>
        <T center soft>{`${plural(n, 'evening')} so far.${first ? ` Tomorrow starts with ${first.charAt(0).toLowerCase() + first.slice(1)}.` : ''}`}</T>
        {fresh.map((m) => <T key={m.id} kind="strong" center>{m.name}</T>)}
        <Button style={{ alignSelf: 'stretch', marginTop: 20 }} onPress={() => leave()}>Done for tonight</Button>
      </View>
    </LookContext.Provider>
  );
}
