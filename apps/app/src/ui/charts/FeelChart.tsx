import { useMemo, useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { addDays, daysBetween, feelWord, line, rolling, signed, type Book, type DateKey } from '@app/core';
import { T, useSvgId } from '../bits';
import { SANS, useLook } from '../theme';
import { long } from '../words';

const WORDS: [string, number][] = [['Alive', 2], ['Good', 1], ['Level', 0], ['Low', -1], ['Drained', -2]];
export function FeelChart({ book, from, to, today, width, h = 190 }: { book: Book; from: DateKey; to: DateKey; today: DateKey; width: number; h?: number }) {
  const c = useLook(), id = useSvgId(), [at, setAt] = useState<number | null>(null);
  const end = to < today ? to : today, pts = rolling(book.days, from, end), total = daysBetween(from, to) + 1, left = 58, W = width - left, iw = Math.max(40, (W * pts.length) / total);
  const l = useMemo(() => line(pts.map((p) => p.value), iw, h, -2, 2), [pts, iw, h]);
  const ticks: { i: number; s: string }[] = [];
  for (let i = 0; i < total; i++) { const d = addDays(from, i); if (d.endsWith('-01')) ticks.push({ i, s: monthShort(d, total, width) }); }
  const touch = (e: GestureResponderEvent) => { const x = e.nativeEvent.locationX; setAt(x < 50 ? null : l.index(Math.min(x - left, iw))); };
  const p = at === null ? null : pts[at], day = p ? book.days.find((d) => d.date === p.date) : null;
  return (
    <View>
      <View accessible accessibilityRole="image" accessibilityLabel={`Seven-day average of how the days felt, from ${long(from)} to ${long(end)}`}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch}>
        <Svg width={width} height={h + 26} pointerEvents="none">
          <Defs><ClipPath id={id + 'u'}><Rect x={0} y={-4} width={width} height={h / 2 + 4} /></ClipPath><ClipPath id={id + 'd'}><Rect x={0} y={h / 2} width={width} height={h / 2 + 4} /></ClipPath></Defs>
          {WORDS.map(([n, v]) => <G key={n}><SvgText x={0} y={l.y(v) + (v === 2 ? 10 : v === -2 ? -1 : 4)} fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{n}</SvgText><Path d={`M${left} ${l.y(v)}H${width}`} stroke={v ? c.line : c.edge} strokeWidth={1} /></G>)}
          <G transform={`translate(${left} 0)`}>
            <Path d={l.area} fill={c.feel.up2} opacity={0.42} clipPath={`url(#${id}u)`} />
            <Path d={l.area} fill={c.feel.down2} opacity={0.42} clipPath={`url(#${id}d)`} />
            <Path d={l.d} fill="none" stroke={c.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          </G>
          {ticks.map((t) => <SvgText key={t.i} x={left + (W * t.i) / total + 2} y={h + 20} fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{t.s}</SvgText>)}
          {at !== null ? <><Path d={`M${left + l.x(at)} 0V${h}`} stroke={c.soft} strokeWidth={1} />{p?.value != null ? <Circle cx={left + l.x(at)} cy={l.y(p.value)} r={5} fill={c.ink} stroke={c.bg} strokeWidth={2} /> : null}</> : null}
        </Svg>
      </View>
      <T kind="small" soft style={{ minHeight: 46, marginTop: 6 }}>{p ? `${long(p.date)}. ${p.value === null ? 'Too few evenings that week for an average.' : `${signed(p.value)} over the seven days.`} ${day?.closed ? `The day itself: ${feelWord(day.feel ?? 0).toLowerCase()}. ` : ''}${day?.line ?? ''}` : 'Touch the line to read a week.'}</T>
    </View>
  );
}
const monthShort = (d: DateKey, total: number, w: number) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+d.slice(5, 7) - 1].slice(0, total > 200 && w < 620 ? 1 : 3);
