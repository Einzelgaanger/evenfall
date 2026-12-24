import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Circle, ClipPath, Defs, Path, Rect } from 'react-native-svg';
import { fedBy, progress, type DateKey, type Goal, type Pace } from '@app/core';
import { Button, T, useSvgId } from './bits';
import { useLook } from './theme';
import { plural } from './words';
import { useStore } from '@/store/store';

export const PACE: Record<Pace, string> = { done: 'Done', ahead: 'Ahead', 'on pace': 'On pace', behind: 'Behind', missed: 'Didn’t happen', dropped: 'Let go', open: 'Not yet' };
export function PaceMark({ pace }: { pace: Pace }) {
  const c = useLook(), id = useSvgId(), y = { done: 5, ahead: 6, 'on pace': 11, open: 11, behind: 14.5, missed: 14.5, dropped: 11 }[pace];
  return <Svg width={19} height={15} viewBox="0 0 24 16"><Defs><ClipPath id={id}><Rect width={24} height={11} /></ClipPath></Defs><Circle cx={12} cy={y} r={4.6} fill="none" stroke={c.ink} strokeWidth={1.4} />{pace === 'open' || pace === 'dropped' ? null : <Circle cx={12} cy={y} r={4.6} fill={c.ink} clipPath={`url(#${id})`} />}<Path d="M2 11.4H22" stroke={c.ink} strokeWidth={1.4} /></Svg>;
}
const n = (x: number) => Number(x.toFixed(1)).toLocaleString('en-GB');
export function GoalRow({ goal, all, today, first, acts, light, dim, lit, onLit }: { goal: Goal; all: Goal[]; today: DateKey; first?: boolean; acts?: boolean; light?: boolean; dim?: boolean; lit?: boolean; onLit?: (id: string | null) => void }) {
  const c = useLook(), { book, logGoal, put } = useStore(), p = progress(goal, today), m = goal.measure, up = all.find((g) => g.id === goal.parent), live = p.elapsed > 0 && p.elapsed < 1 && !['done', 'dropped', 'missed'].includes(p.pace);
  const amount = m.type === 'tick' ? '' : `${n(p.value)}${m.type === 'number' && m.target < m.from ? '' : ` of ${n(p.target)}`}${m.type === 'number' && m.unit ? ` ${m.unit}` : ''}`;
  const land = p.projected === null || p.share === 0 ? null : Math.min(1, Math.max(0, (p.projected - p.from) / (p.target - p.from || 1)));
  const fed = light ? null : fedBy(goal, all, book.days);
  const says = p.pace === 'open' ? (p.daysLeft ? `${plural(p.daysLeft, 'day')} left` : 'Last day') : p.projected !== null && p.share > 0 && live ? `At this rate, ${m.type === 'times' ? Math.round(p.projected) : n(Math.round(p.projected))}` : live ? `${plural(p.daysLeft, 'day')} left` : '';
  const open = !['done', 'dropped', 'missed'].includes(p.pace);
  return (
    <View onPointerEnter={() => onLit?.(goal.id)} onPointerLeave={() => onLit?.(null)} style={{ paddingVertical: 16, borderTopWidth: first ? 0 : 1, borderColor: c.line, opacity: dim && !lit ? 0.34 : 1 }}>
      <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/goal/[id]', params: { id: goal.id } })}>
        <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'space-between' }}><T kind="goal" style={{ flex: 1 }}>{goal.text}</T>{amount ? <T kind="strong" style={{ fontSize: 15.5 }}>{amount}</T> : null}</View>
        {m.type === 'tick' ? <View style={{ height: 8 }} /> : (
          <View style={{ height: 8, borderRadius: 4, backgroundColor: c.track, marginTop: 12, marginBottom: 9 }}>
            {live && land !== null && land > p.share ? <View style={{ position: 'absolute', height: 8, borderRadius: 4, width: `${100 * land}%`, backgroundColor: c.fill, opacity: 0.28 }} /> : null}
            <View style={{ position: 'absolute', height: 8, borderRadius: 4, minWidth: 3, width: `${100 * p.share}%`, backgroundColor: c.fill }} />
            {live ? <View style={{ position: 'absolute', top: -5, bottom: -5, width: 5, marginLeft: -2.5, left: `${100 * p.elapsed}%`, backgroundColor: c.ink, borderWidth: 1.5, borderColor: c.bg }} /> : null}
          </View>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}><PaceMark pace={p.pace} /><T kind="small" style={{ color: c.ink }}>{PACE[p.pace]}</T></View>
          {says ? <T kind="small" soft>{says}</T> : null}
        </View>
        {light ? null : <>{up ? <T kind="small" soft style={{ marginTop: 3 }}>{`Part of “${up.text}”`}</T> : null}{fed?.chosen ? <T kind="small" soft style={{ marginTop: 3 }}>{`${fed.done} of ${plural(fed.chosen, 'daily thing')} went into it`}</T> : null}</>}
      </Pressable>
      {acts && open ? <View style={{ marginTop: 10 }}><Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => m.type === 'number' ? router.push({ pathname: '/goal/[id]', params: { id: goal.id } }) : m.type === 'tick' ? put([[`goal/${goal.id}`, { ...goal, log: [...goal.log, { date: today, value: 1 }] }]]) : logGoal(goal.id, today)}>{m.type === 'times' ? 'Add one' : m.type === 'tick' ? 'Mark it done' : 'Update the number'}</Button></View> : null}
    </View>
  );
}
