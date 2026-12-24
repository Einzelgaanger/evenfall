// The first evening. Five short screens, then straight into closing today.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { APP, HELLO, type Goal, type Mark, type Thing } from '@app/core';
import { router } from 'expo-router';
import { FlowShell } from '@/ui/FlowShell';
import { Chip, Chips, Field } from '@/ui/bits';
import { clock } from '@/ui/words';
import { dayNow, DEFAULTS, newId, useStore } from '@/store/store';
import { openYearIfSignedIn } from '@/site';

const TIMES = [1140, 1200, 1230, 1260, 1290, 1320];
export default function Hello() {
  const { put, now, lookAround } = useStore(), [step, setStep] = useState(0), [name, setName] = useState(''), [at, setAt] = useState(DEFAULTS.remindAt), [things, setThings] = useState(['', '', '']), [marks, setMarks] = useState(['', '']), [goal, setGoal] = useState('');
  const swap = (xs: string[], i: number, v: string) => xs.map((x, k) => (k === i ? v : x));
  const finish = () => {
    const today = dayNow(now), rows: [string, unknown][] = [['settings', { ...DEFAULTS, name: name.trim(), remindAt: at, opens: Math.min(DEFAULTS.opens, at - 60), joined: today }]];
    for (const x of things) if (x.trim()) { const id = newId(); rows.push([`thing/${id}`, { id, name: x.trim(), state: 'running', start: null, end: null } satisfies Thing]); }
    for (const x of marks) if (x.trim()) { const id = newId(); rows.push([`mark/${id}`, { id, name: x.trim(), perWeek: 3, since: today, until: null } satisfies Mark]); }
    if (goal.trim()) { const id = newId(); rows.push([`goal/${id}`, { id, text: goal.trim(), kind: 'year', period: today.slice(0, 4), parent: null, measure: { type: 'tick' }, log: [] } satisfies Goal]); }
    put(rows);
    setTimeout(() => router.push({ pathname: '/review/[date]', params: { date: today } }), 60); // once the tabs exist, open the first day over them
  };
  const S = [
    { t: APP.name, h: `${APP.line} Three minutes in the evening, ten at the end of the week, and it all adds up to a picture of your year. ${HELLO.startHelp}`, b: <Field label={HELLO.name} value={name} onChangeText={setName} accessibilityLabel={HELLO.name} autoComplete="given-name" /> },
    { t: HELLO.evening, h: HELLO.eveningHelp, b: <Chips>{TIMES.map((m) => <Chip key={m} on={at === m} onPress={() => setAt(m)}>{clock(m)}</Chip>)}</Chips> },
    { t: HELLO.things, h: HELLO.thingsHelp, b: <View style={{ gap: 14 }}>{things.map((x, i) => <Field key={i} label={HELLO.thingLabels[i]} placeholder={HELLO.thingPh[i]} value={x} onChangeText={(v) => setThings(swap(things, i, v))} accessibilityLabel={HELLO.thingLabels[i]} />)}</View> },
    { t: HELLO.marks, h: HELLO.marksHelp, b: <View style={{ gap: 14 }}>{marks.map((x, i) => <Field key={i} label={HELLO.markLabels[i]} placeholder={HELLO.markPh[i]} value={x} onChangeText={(v) => setMarks(swap(marks, i, v))} accessibilityLabel={HELLO.markLabels[i]} />)}</View> },
    { t: HELLO.goal, h: HELLO.goalHelp, b: <Field big label={HELLO.goalLabel} value={goal} onChangeText={setGoal} placeholder={HELLO.goalPh} accessibilityLabel={HELLO.goalLabel} /> },
  ][step];
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlowShell step={step} of={5} title={S.t} help={S.h} onBack={step ? () => setStep(step - 1) : undefined} back="Back" next={step === 4 ? 'Start with tonight' : 'Next'} onNext={step === 4 ? finish : () => setStep(step + 1)} other={step === 0 ? { label: HELLO.look, onPress: lookAround } : undefined}>
        {S.b}
        {step === 0 ? <View style={{ marginTop: 22 }}><Chips><Chip onPress={() => router.push('/sign-in')}>{HELLO.signIn}</Chip><Chip onPress={() => void openYearIfSignedIn(() => router.push({ pathname: '/sign-in', params: { next: 'year' } }))}>{HELLO.year}</Chip></Chips></View> : null}
      </FlowShell>
    </KeyboardAvoidingView>
  );
}
