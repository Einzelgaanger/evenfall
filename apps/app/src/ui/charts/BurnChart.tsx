import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { daysBetween, firstDay, lastDay, progress, type DateKey, type Goal } from '@app/core';
import { SANS, useLook } from '../theme';
import { short } from '../words';

export function BurnChart({ goal, today, width }: { goal: Goal; today: DateKey; width: number }) {
  const c = useLook();
  if (goal.measure.type === 'tick') return null;
  const p = progress(goal, today), s = firstDay(goal.kind, goal.period), e = lastDay(goal.kind, goal.period), span = Math.max(1, daysBetween(s, e)), h = 150, W = width - 8;
  const x = (d: DateKey) => (W * Math.max(0, daysBetween(s, d))) / span, y = (sh: number) => h - sh * 136;
  const m = goal.measure, share = (v: number) => Math.min(1.05, Math.max(0, (v - p.from) / (p.target - p.from)));
  let n = 0;
  const pts = goal.log.filter((q) => q.date <= today).map((q) => { n = m.type === 'times' ? n + q.value : q.value; return [x(q.date), y(share(n))] as const; });
  let d = `M0 ${h}`;
  pts.forEach(([a, b]) => { d += m.type === 'times' ? `H${a.toFixed(1)}V${b.toFixed(1)}` : `L${a.toFixed(1)} ${b.toFixed(1)}`; });
  const end = today < e ? today : e, lastY = pts.length ? pts[pts.length - 1][1] : h;
  if (m.type === 'times' || pts.length) d += `H${x(end).toFixed(1)}`;
  const land = p.projected === null || p.share === 0 ? null : share(p.projected);
  const nth = (v: number) => (Number.isInteger(v) ? v : +v.toFixed(1)).toLocaleString('en-GB');
  return (
    <Svg width={width} height={172} accessibilityRole="image" accessibilityLabel={`${goal.text}, ${nth(p.value)} of ${nth(p.target)}`}>
      <Path d={`M0 ${h}H${width}M0 ${y(1)}H${width}`} stroke={c.line} strokeWidth={1} />
      <Path d={`M0 ${h}L${W} ${y(1)}`} stroke={c.soft} strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
      {land !== null && today < e ? <Path d={`M${x(end)} ${lastY}L${W} ${y(land)}`} stroke={c.fill} strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" fill="none" /> : null}
      <Path d={d} fill="none" stroke={c.fill} strokeWidth={2.5} strokeLinejoin="round" />
      <Circle cx={x(end)} cy={lastY} r={5} fill={c.fill} stroke={c.bg} strokeWidth={2} />
      <SvgText x={0} y={168} fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{short(s)}</SvgText>
      <SvgText x={width} y={168} textAnchor="end" fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{short(e)}</SvgText>
      <SvgText x={width} y={y(1) - 5} textAnchor="end" fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{nth(p.target)}</SvgText>
    </Svg>
  );
}
