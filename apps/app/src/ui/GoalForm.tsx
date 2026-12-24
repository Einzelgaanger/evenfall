import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { GOALS_COPY, lastDay, periodOf, PLAN, yearly, type Goal } from '@app/core';
import { Button, Field, Segments, T } from './bits';
import { LookContext, LOOKS } from './theme';
import { newId, useStore } from '@/store/store';

const TYPES = [['tick', 'Done or not'], ['times', 'So many times'], ['number', 'Reach a number']] as const;
const UP: Record<Goal['kind'], Goal['kind'] | null> = { week: 'month', month: 'quarter', quarter: 'year', year: null };

export function GoalForm({ kind, period, goal, onClose }: { kind: Goal['kind']; period: string; goal?: Goal; onClose: () => void }) {
  const { book, me, put } = useStore();
  const [text, setText] = useState(goal?.text ?? ''), [type, setType] = useState<Goal['measure']['type']>(goal?.measure.type ?? 'tick');
  const [from, setFrom] = useState(goal?.measure.type === 'number' ? String(goal.measure.from) : ''), [target, setTarget] = useState(goal && goal.measure.type !== 'tick' ? String(goal.measure.target) : ''), [unit, setUnit] = useState(goal?.measure.type === 'number' ? goal.measure.unit : '');
  const [parent, setParent] = useState<string | null>(goal?.parent ?? null);
  const up = UP[kind], parents = up ? book.goals.filter((g) => g.kind === up && g.period === periodOf(up, lastDay(kind, period), me) && !g.dropped) : [];
  const save = () => {
    if (!text.trim()) return;
    const measure: Goal['measure'] = type === 'tick' ? { type: 'tick' } : type === 'times' ? { type: 'times', target: Math.max(1, +target || 1) } : { type: 'number', from: +from || 0, target: +target || 0, unit: unit.trim() };
    if (goal) put([[`goal/${goal.id}`, { ...goal, text: text.trim(), parent, measure }]]);
    else { const id = newId(); put([[`goal/${id}`, { id, text: text.trim(), kind, period, parent, measure, log: [] } satisfies Goal]]); }
    onClose();
  };
  return (
    <LookContext.Provider value="day">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 25 }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(4,20,22,.6)', justifyContent: 'flex-end' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={{ flex: 1 }} />
          <View style={{ backgroundColor: LOOKS.day.bg, maxHeight: '92%', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 28, gap: 14 }}>
              <T kind="h2">{goal ? GOALS_COPY.edit : `A new ${kind} goal`}</T>
              <Field label="The goal" value={text} onChangeText={setText} placeholder={kind === 'week' ? 'Something you could finish in a week' : 'What do you want to be true?'} accessibilityLabel="The goal" autoFocus />
              {text.trim() ? <>
                <Segments label="How you’ll know" options={TYPES} value={type} onChange={setType} />
                {type === 'tick' ? null : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{type === 'number' ? <Field label="From" value={from} onChangeText={setFrom} keyboardType="numeric" accessibilityLabel="From" style={{ flex: 1, minWidth: 90 }} /> : null}<Field label={type === 'times' ? 'How many times' : 'To'} value={target} onChangeText={setTarget} keyboardType="numeric" accessibilityLabel="Target" style={{ flex: 1, minWidth: 90 }} />{type === 'number' ? <Field label="Unit" value={unit} onChangeText={setUnit} accessibilityLabel="Unit" style={{ flex: 1, minWidth: 90 }} /> : null}</View>}
                {parents.length ? <View style={{ gap: 8 }}><T kind="small" soft>{PLAN.part}</T><T kind="small" soft>{PLAN.partHelp}</T>{parents.map((g) => <Pressable key={g.id} accessibilityRole="button" aria-selected={parent === g.id} onPress={() => setParent(parent === g.id ? null : g.id)} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ fontWeight: parent === g.id ? '600' : '400' }}>{parent === g.id ? `Part of “${g.text}”` : g.text}</T></Pressable>)}</View> : up ? <T kind="small" soft>{PLAN.partHelp}</T> : null}
                {yearly.isAvoiding(text) ? <T kind="small" soft>This is phrased as something to avoid. What would you be doing instead?</T> : null}
              </> : null}
              <Button onPress={save} disabled={!text.trim()}>{goal ? GOALS_COPY.save : GOALS_COPY.add}</Button>
              <Button quiet onPress={onClose}>Not now</Button>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LookContext.Provider>
  );
}
