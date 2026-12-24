import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { PanResponder, Pressable, View } from 'react-native';
import { addDays, livingGoals, markTask, PLAN, PLAN_MAX, progress, writePlan, type Task } from '@app/core';
import { Button, Check, Chip, Chips, Field, T, tap } from './bits';
import { newId, useStore } from '@/store/store';

type Row = { id: string; text: string; goal: string | null; state: Task['state']; moves?: number };
const blank = (): Row => ({ id: newId(), text: '', goal: null, state: null });
const labelOf = (i: number) => PLAN.labels[i] ?? PLAN.another;
const asRow = (t: Task): Row => ({ id: t.id, text: t.text, goal: t.goal, state: t.state, ...(t.moves && { moves: t.moves }) });
const slots = (three: Task[], prev: Row[] = []) => {
  const byId = new Map(three.map((t) => [t.id, t]));
  const rows: Row[] = prev.length ? prev.map((r) => { const t = byId.get(r.id); return t ? asRow(t) : r; }) : three.map(asRow);
  for (const t of three) if (!rows.some((r) => r.id === t.id)) rows.push(asRow(t));
  while (rows.length < 3) rows.push(blank());
  return rows.slice(0, PLAN_MAX);
};

export function ThreeList({ date, closed, onTick, onPush }: { date: string; closed: boolean; onTick: (task: Task) => void; onPush: (task: Task) => void }) {
  const { book, me, day, put } = useStore(), rec = day(date);
  const goals = livingGoals(book.goals, date, me).filter((g) => !['done', 'dropped'].includes(progress(g, date).pace));
  const [rows, setRows] = useState(() => slots(rec.three));
  useEffect(() => { setRows((prev) => slots(rec.three, prev)); }, [date, rec.three.map((t) => t.id + t.text + t.goal + t.state).join('|')]);
  if (closed) {
    if (!rec.three.length) return <T soft>You didn’t set any for this day.</T>;
    return <View>{rec.three.map((task) => {
      const g = book.goals.find((x) => x.id === task.goal);
      return <View key={task.id} style={{ paddingVertical: 12, flexDirection: 'row', gap: 14 }}><Check state={task.state} /><View style={{ flex: 1 }}><T kind="task" soft={task.state === 'done' || task.state === 'moved'} style={task.state === 'done' ? { textDecorationLine: 'line-through' } : undefined}>{task.text}</T>{g ? <T kind="small" soft>{`Part of “${g.text}”`}</T> : null}{task.state === 'moved' ? <T kind="small" soft>{PLAN.pushed}</T> : null}</View></View>;
    })}</View>;
  }
  const save = (next: typeof rows) => {
    setRows(next);
    put([[`day/${date}`, writePlan({ ...rec, date }, next.map((t) => ({ id: t.id, text: t.text, goal: t.goal, state: t.state ?? null, ...(t.moves && { moves: t.moves }) })))]]);
  };
  return <View>
    <T kind="small" soft style={{ marginBottom: 8 }}>{rec.three.length ? PLAN.todayHelp : PLAN.none}</T>
    {goals.length ? <T kind="small" soft style={{ marginBottom: 8 }}>{PLAN.partHelp}</T> : null}
    {rows.map((task, i) => {
      const live = rec.three.find((t) => t.id === task.id) ?? task;
      const open = !!task.text.trim() && live.state !== 'done' && live.state !== 'moved';
      const edit = (x: Partial<typeof task>) => save(rows.map((o, k) => (k === i ? { ...o, ...x } : o)));
      return (
        <SwipeRow key={task.id} enabled={open} onDone={() => onTick({ ...live, text: task.text, goal: task.goal, state: null })} onTomorrow={() => onPush({ ...live, text: task.text, goal: task.goal })}>
          <View style={{ paddingVertical: 12, gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
              <Pressable accessibilityRole="checkbox" aria-checked={live.state === 'done'} onPress={() => { if (task.text.trim()) { tap(); onTick({ ...live, text: task.text, goal: task.goal }); } }} style={{ minHeight: 44, justifyContent: 'center' }}><Check state={live.state} /></Pressable>
              <View style={{ flex: 1, gap: 8 }}>
                <Field big label={labelOf(i)} value={task.text} onChangeText={(text) => edit({ text })} accessibilityLabel={`Thing ${i + 1} for today`} />
                {task.text.trim() && goals.length ? <Chips>{goals.map((g) => <Chip key={g.id} on={task.goal === g.id} onPress={() => edit({ goal: task.goal === g.id ? null : g.id })}>{g.text}</Chip>)}</Chips> : null}
                {live.state === 'moved' ? <T kind="small" soft>{PLAN.pushed}</T> : null}
              </View>
            </View>
            {open ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingLeft: 40 }}>
              <Button quiet onPress={() => onTick({ ...live, text: task.text, goal: task.goal })}>{PLAN.done}</Button>
              <Button quiet onPress={() => onPush({ ...live, text: task.text, goal: task.goal })}>{PLAN.push}</Button>
            </View> : live.state === 'done' ? <View style={{ paddingLeft: 40 }}><Button quiet onPress={() => onTick({ ...live, text: task.text, goal: task.goal })}>{PLAN.undo}</Button></View> : null}
          </View>
        </SwipeRow>
      );
    })}
    {rows.length < PLAN_MAX ? <Button quiet style={{ alignSelf: 'flex-start', marginTop: 8 }} onPress={() => setRows([...rows, blank()])}>{PLAN.add}</Button> : null}
    <T kind="small" soft style={{ marginTop: 8 }}>{PLAN.swipe}</T>
  </View>;
}

export function ReviewThree({ three, goals, onChange, onPush }: { three: Task[]; goals: { id: string; text: string }[]; onChange: (three: Task[]) => void; onPush: (task: Task) => void }) {
  const day = { date: '', closed: false, feel: null, sleep: null, three, marks: {}, things: [], people: [], line: '', asked: null };
  const patch = (id: string, x: Partial<Task>) => onChange(three.map((t) => (t.id === id ? { ...t, ...x } : t)));
  return <View style={{ gap: 8 }}>
    <T kind="small" soft>{PLAN.swipe}</T>
    {goals.length ? <T kind="small" soft>{PLAN.partHelp}</T> : null}
    {three.map((task) => {
      const open = !!task.text.trim() && task.state !== 'done' && task.state !== 'moved';
      return (
        <SwipeRow key={task.id} enabled={open} onDone={() => onChange(markTask(day, task.id, 'done').three)} onTomorrow={() => onPush(task)}>
          <View style={{ gap: 10, paddingVertical: 8 }}>
            <Field big value={task.text} onChangeText={(text) => patch(task.id, { text })} accessibilityLabel={task.text || PLAN.edit} />
            {task.text.trim() && goals.length ? <Chips>{goals.map((g) => <Chip key={g.id} on={task.goal === g.id} onPress={() => patch(task.id, { goal: task.goal === g.id ? null : g.id })}>{g.text}</Chip>)}</Chips> : null}
            {task.text.trim() ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Button quiet onPress={() => onChange(markTask(day, task.id, task.state === 'done' ? null : 'done').three)}>{task.state === 'done' ? PLAN.undo : PLAN.done}</Button>
              {open ? <Button quiet onPress={() => onPush(task)}>{PLAN.push}</Button> : null}
              {open ? <Button quiet onPress={() => onChange(markTask(day, task.id, 'no').three)}>{PLAN.notToday}</Button> : null}
              {task.state === 'moved' ? <T kind="small" soft>{PLAN.pushed}</T> : null}
              {task.state === 'no' ? <T kind="small" soft>{PLAN.notToday}</T> : null}
            </View> : null}
          </View>
        </SwipeRow>
      );
    })}
    {three.length < PLAN_MAX ? <Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => onChange([...three, { id: newId(), text: '', goal: null, state: null }])}>{PLAN.add}</Button> : null}
  </View>;
}

function SwipeRow({ enabled, onDone, onTomorrow, children }: { enabled: boolean; onDone: () => void; onTomorrow: () => void; children: ReactNode }) {
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => enabled && Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
    onPanResponderRelease: (_, g) => { if (!enabled) return; if (g.dx > 56) { tap(); onDone(); } else if (g.dx < -56) { tap(); onTomorrow(); } },
  }), [enabled, onDone, onTomorrow]);
  return <View {...pan.panHandlers} accessibilityHint={enabled ? PLAN.swipe : undefined}>{children}</View>;
}

export function PlanTomorrow({ today }: { today: string }) {
  const { book, me, day, put } = useStore(), nextDate = addDays(today, 1), rec = day(nextDate);
  const goals = livingGoals(book.goals, nextDate, me).filter((g) => !['done', 'dropped'].includes(progress(g, today).pace));
  const [rows, setRows] = useState(() => slots(rec.three));
  useEffect(() => { setRows((prev) => slots(rec.three, prev)); }, [nextDate, rec.three.map((t) => t.id + t.text + t.goal).join('|')]);
  const save = (next: typeof rows) => {
    setRows(next);
    const three: Task[] = next.map((t) => ({ id: t.id, text: t.text, goal: t.goal, state: null, ...(t.moves && { moves: t.moves }) }));
    put([[`day/${nextDate}`, writePlan({ ...rec, date: nextDate }, three)]]);
  };
  return (
    <View style={{ gap: 16 }}>
      <T kind="small" soft>{PLAN.writeHelp}</T>
      {rows.map((t, i) => {
        const edit = (x: Partial<typeof t>) => save(rows.map((o, k) => (k === i ? { ...o, ...x } : o)));
        return (
          <View key={t.id} style={{ gap: 8 }}>
            <Field big label={labelOf(i)} value={t.text} onChangeText={(text) => save(rows.map((o, k) => (k === i ? { ...o, text } : o)))} accessibilityLabel={`Thing ${i + 1} for tomorrow`} />
            {t.text.trim() && goals.length ? <Chips>{goals.map((g) => <Chip key={g.id} on={t.goal === g.id} onPress={() => edit({ goal: t.goal === g.id ? null : g.id })}>{g.text}</Chip>)}</Chips> : null}
          </View>
        );
      })}
      {rows.length < PLAN_MAX ? <Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => setRows([...rows, blank()])}>{PLAN.add}</Button> : null}
    </View>
  );
}
