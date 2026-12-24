import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { addDays, periodOf, PLAN, progress, writeTomorrow, type Task } from '@app/core';
import { Button, Check, Chip, Chips, Field, T, tap } from './bits';
import { newId, useStore } from '@/store/store';

export function ThreeList({ date, closed, onTick, onPush }: { date: string; closed: boolean; onTick: (task: Task) => void; onPush: (task: Task) => void }) {
  const { book, day } = useStore(), rec = day(date);
  if (!rec.three.length) return <T soft>{closed ? 'You didn’t set any for this day.' : PLAN.none}</T>;
  return <View>{rec.three.map((task) => {
    const g = book.goals.find((x) => x.id === task.goal);
    const open = !closed && task.state !== 'done' && task.state !== 'moved';
    return (
      <View key={task.id} style={{ paddingVertical: 12, gap: 8 }}>
        <Pressable accessibilityRole="checkbox" aria-checked={task.state === 'done'} aria-disabled={closed} onPress={() => { if (!closed) { tap(); onTick(task); } }} style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
          <Check state={task.state} />
          <View style={{ flex: 1 }}>
            <T kind="task" soft={task.state === 'done' || task.state === 'moved'} style={task.state === 'done' ? { textDecorationLine: 'line-through' } : undefined}>{task.text}</T>
            {g ? <T kind="small" soft>{`Part of “${g.text}”`}</T> : null}
            {task.state === 'moved' ? <T kind="small" soft>{PLAN.pushed}</T> : null}
          </View>
        </Pressable>
        {open ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingLeft: 40 }}>
          <Button quiet onPress={() => onTick(task)}>{PLAN.done}</Button>
          <Button quiet onPress={() => onPush(task)}>{PLAN.push}</Button>
        </View> : task.state === 'done' && !closed ? <View style={{ paddingLeft: 40 }}><Button quiet onPress={() => onTick(task)}>{PLAN.undo}</Button></View> : null}
      </View>
    );
  })}</View>;
}

export function PlanTomorrow({ today }: { today: string }) {
  const { book, me, day, put } = useStore(), nextDate = addDays(today, 1), rec = day(nextDate);
  const week = periodOf('week', nextDate, me), goals = book.goals.filter((g) => g.kind === 'week' && g.period === week && !['done', 'dropped'].includes(progress(g, today).pace));
  const [rows, setRows] = useState(() => [0, 1, 2].map((i) => rec.three[i] ?? { id: newId(), text: '', goal: null as string | null }));
  useEffect(() => { setRows([0, 1, 2].map((i) => rec.three[i] ?? { id: newId(), text: '', goal: null })); }, [nextDate, rec.three.map((t) => t.id + t.text + t.goal).join('|')]);
  const save = (next: typeof rows) => {
    setRows(next);
    const three: Task[] = next.map((t) => ({ id: t.id, text: t.text, goal: t.goal, state: null, ...(t.moves && { moves: t.moves }) }));
    put([[`day/${nextDate}`, writeTomorrow(rec.closed ? rec : { ...rec, date: nextDate }, three)]]);
  };
  return (
    <View style={{ gap: 16 }}>
      <T kind="small" soft>{PLAN.writeHelp}</T>
      {rows.map((t, i) => {
        const edit = (x: Partial<typeof t>) => save(rows.map((o, k) => (k === i ? { ...o, ...x } : o)));
        return (
          <View key={t.id} style={{ gap: 8 }}>
            <Field big label={PLAN.labels[i]} value={t.text} onChangeText={(text) => save(rows.map((o, k) => (k === i ? { ...o, text } : o)))} accessibilityLabel={`Thing ${i + 1} for tomorrow`} />
            {t.text.trim() && goals.length ? <Chips>{goals.map((g) => <Chip key={g.id} on={t.goal === g.id} onPress={() => edit({ goal: t.goal === g.id ? null : g.id })}>{g.text}</Chip>)}</Chips> : null}
          </View>
        );
      })}
    </View>
  );
}
