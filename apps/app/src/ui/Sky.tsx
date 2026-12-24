// One ray for every day, out for better and in for harder. The same picture for a week, a month, a quarter or a year.
// All the geometry comes from sky() in @app/core. Rays are joined into five paths, so a whole year is five shapes, not 365.
import { useMemo, useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { addDays, lastDay, daysBetween, raysFor, sky, TONES, type Day, type DateKey } from '@app/core';
import { T } from './bits';
import { SANS, useLook } from './theme';
import { long, MONTHS, WEEKDAYS } from './words';
import { weekday } from '@app/core';

export function Sky({ days, from, to, today, width, big, under, readable = true }: { days: Day[]; from: DateKey; to: DateKey; today: DateKey; width: number; big?: string; under?: string; readable?: boolean }) {
  const c = useLook(), [at, setAt] = useState<number | null>(null);
  const { k, n, words } = useMemo(() => {
    const feel = new Map(days.filter((d) => d.closed).map((d) => [d.date, d.feel as number | null])), k = sky(raysFor(feel, from, to, today), width), n = daysBetween(from, to) + 1;
    const words: { i: number; s: string }[] = [];
    if (n <= 7) for (let i = 0; i < n; i++) words.push({ i, s: WEEKDAYS[weekday(addDays(from, i))][0] });
    else if (n <= 31) for (let i = 0; i < n; i++) { if (i === 0 || (i + 1) % 5 === 0) words.push({ i, s: String(i + 1) }); }
    else for (let i = 0; i < n; ) { const d = addDays(from, i), len = daysBetween(d, lastDay('month', d.slice(0, 7))) + 1, m = MONTHS[+d.slice(5, 7) - 1]; words.push({ i: i + Math.floor(len / 2), s: n > 120 && width < 620 ? m[0] : m.slice(0, 3) }); i += len; }
    return { k, n, words };
  }, [days, from, to, today, width]);
  const touch = (e: GestureResponderEvent) => setAt(k.hit(e.nativeEvent.locationX, e.nativeEvent.locationY));
  const date = at === null ? null : addDays(from, at), day = date ? days.find((d) => d.date === date && d.closed) : null, p = at === null ? null : k.label(at, k.R);
  return (
    <View>
      <View accessible accessibilityRole="image" accessibilityLabel={`${days.filter((d) => d.closed && d.date >= from && d.date <= to).length} evenings, each drawn by how it felt`}
        onStartShouldSetResponder={() => readable} onMoveShouldSetResponder={() => readable} onResponderGrant={touch} onResponderMove={touch}>
        <Svg width={k.w} height={k.h} pointerEvents="none">
          <Path d={k.line} fill="none" stroke={c.edge} opacity={0.55} />
          {n <= 100 ? k.ahead.map((q, i) => <Circle key={i} cx={q.x} cy={q.y} r={2} fill={c.edge} opacity={0.8} />) : null}
          {k.gaps.map((q, i) => <Circle key={i} cx={q.x} cy={q.y} r={n > 100 ? 1.1 : 3} fill={c.sky2} stroke={c.edge} />)}
          {TONES.map((t) => (k.paths[t] ? <Path key={t} d={k.paths[t]} stroke={c.feel[t]} strokeWidth={k.thick} fill="none" /> : null))}
          {words.map((w) => { const q = k.label(w.i); return <SvgText key={w.i} x={q.x} y={q.y + 4} textAnchor="middle" fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{w.s}</SvgText>; })}
          {k.sun && today <= to ? <Circle cx={k.sun.x} cy={k.sun.y} r={7} fill={c.sun} stroke={c.sky2} strokeWidth={3} /> : null}
          {p ? <Circle cx={p.x} cy={p.y} r={5} fill="none" stroke={c.ink} strokeWidth={2} /> : null}
        </Svg>
        {big ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 14 }}><T center kind="num" style={{ fontSize: 44, lineHeight: 46 }}>{big}</T><T center kind="small">{under ?? ''}</T></View> : null}
      </View>
      {readable ? <View style={{ minHeight: 66, paddingHorizontal: 20, paddingTop: 6 }}><T center kind="small">{date ? `${long(date)}. ${date > today ? 'Not yet.' : day ? `${day.three.length ? `${day.three.filter((t) => t.state === 'done').length} of ${day.three.length} done` : 'Reviewed'}${day.line ? `. ${day.line}` : ''}` : 'Not reviewed.'}` : 'Touch the sky to read a day.'}</T></View> : null}
    </View>
  );
}
