import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { daysBetween, type DateKey } from '@app/core';
import { T } from '../bits';
import { SANS, useLook } from '../theme';
import { MONTHS, short } from '../words';

export function NumberChart({ name, log, target, from, better, start, end, today, width }: { name: string; log: { date: DateKey; value: number }[]; target?: number; from?: number; better: 'up' | 'down'; start: DateKey; end: DateKey; today: DateKey; width: number }) {
  const c = useLook(), [at, setAt] = useState<number | null>(null), l = log.filter((e) => e.date >= start && e.date <= today), h = 112;
  if (l.length < 2) return null;
  const vals = l.map((e) => e.value).concat(target ?? []), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * (better === 'down' ? 0.24 : 0.12) || 1, span = Math.max(1, daysBetween(start, end)), W = width - 6;
  const x = (d: DateKey) => (W * daysBetween(start, d)) / span, y = (v: number) => 106 - ((v - lo + pad) / (hi - lo + 2 * pad)) * 94, last = l[l.length - 1], first = l[0];
  const n = (v: number) => Number.isInteger(v) ? v.toLocaleString('en-GB') : Number(v.toFixed(1)).toLocaleString('en-GB');
  const touch = (e: GestureResponderEvent) => { let b = 0; l.forEach((e2, i) => { if (Math.abs(x(e2.date) - e.nativeEvent.locationX) < Math.abs(x(l[b].date) - e.nativeEvent.locationX)) b = i; }); setAt(b); };
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><T kind="strong" style={{ fontSize: 15.5 }}>{name}</T><T kind="strong" style={{ fontSize: 15.5 }}>{n(last.value)}</T></View>
      <View accessible accessibilityRole="image" accessibilityLabel={`${name}: ${l.map((e) => `${short(e.date)} ${n(e.value)}`).join(', ')}`}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch}>
        <Svg width={width} height={130} pointerEvents="none">
          <Path d={`M0 ${h}H${width}`} stroke={c.line} strokeWidth={1} />
          {target !== undefined && from !== undefined ? <><Path d={`M${x(first.date)} ${y(from)}L${W} ${y(target)}`} stroke={c.soft} strokeWidth={1.5} strokeDasharray="4 4" fill="none" /><SvgText x={width} y={y(target) + (better === 'down' ? 15 : -7)} textAnchor="end" fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{`Goal ${n(target)}`}</SvgText></> : null}
          <Path d={`M${l.map((e) => `${x(e.date).toFixed(1)} ${y(e.value).toFixed(1)}`).join('L')}`} fill="none" stroke={c.fill} strokeWidth={2} strokeLinejoin="round" />
          <Circle cx={x(last.date)} cy={y(last.value)} r={4.5} fill={c.fill} stroke={c.bg} strokeWidth={2} />
          {MONTHS.map((m, i) => (i % 3 ? null : <SvgText key={m} x={(W * i) / 12} y={127} fontSize={12} fontFamily={SANS[400]} fill={c.soft}>{m.slice(0, 3)}</SvgText>))}
          {at !== null ? <Circle cx={x(l[at].date)} cy={y(l[at].value)} r={6} fill={c.ink} stroke={c.bg} strokeWidth={2} /> : null}
        </Svg>
      </View>
      <T kind="small" soft style={{ minHeight: 24 }}>{at === null ? `From ${n(first.value)} in ${MONTHS[+first.date.slice(5, 7) - 1]}.` : `${short(l[at].date)}. ${n(l[at].value)}`}</T>
    </View>
  );
}
