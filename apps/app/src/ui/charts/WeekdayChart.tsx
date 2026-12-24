import { View } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { byWeekday, columns, signed, tone, type Day } from '@app/core';
import { T } from '../bits';
import { SANS, useLook } from '../theme';
import { WEEKDAYS } from '../words';

export function WeekdayChart({ days, width, weekEnds }: { days: Day[]; width: number; weekEnds: number }) {
  const c = useLook(), v = byWeekday(days), order = Array.from({ length: 7 }, (_, i) => v[(weekEnds + 1 + i) % 7]), h = 150, cols = columns(order.map((x) => x.value), width, h, 1.5);
  return (
    <View>
      <Svg width={width} height={174} accessibilityRole="image" accessibilityLabel={order.map((x) => `${WEEKDAYS[x.weekday]} ${x.value === null ? 'not enough evenings' : signed(x.value)}`).join(', ')}>
        <Path d={`M0 ${h / 2}H${width}`} stroke={c.edge} strokeWidth={1} />
        {cols.map((b, i) => (
          <Path key={i} d={b.d || 'M0 0'} fill={b.d ? c.feel[tone((b.v ?? 0) * 1.4)] : 'none'} />
        ))}
        {cols.map((b, i) => b.d && b.v !== null ? <SvgText key={`v${i}`} x={b.cx} y={b.v >= 0 ? b.y - 7 : b.y + 16} textAnchor="middle" fontSize={13} fontFamily={SANS[600]} fill={c.ink}>{signed(b.v)}</SvgText> : null)}
        {cols.map((b, i) => <SvgText key={`d${i}`} x={b.cx} y={168} textAnchor="middle" fontSize={13} fontFamily={SANS[400]} fill={c.soft}>{WEEKDAYS[order[i].weekday].slice(0, width < 420 ? 2 : 3)}</SvgText>)}
      </Svg>
      <T kind="small" soft>A weekday needs four evenings before it gets an average.</T>
    </View>
  );
}
