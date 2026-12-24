import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useLook } from '../theme';

export function Spark({ values, w = 130, h = 30, zero }: { values: (number | null)[]; w?: number; h?: number; zero?: boolean }) {
  const c = useLook(), v = values.filter((x): x is number => x !== null);
  if (v.length < 2) return <View style={{ height: h }} />;
  const lo = zero ? Math.min(0, ...v) : Math.min(...v), hi = Math.max(...v, lo + 0.001), slot = w / values.length, bw = Math.min(13, slot - 2);
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMinYMid meet">
      {values.map((x, i) => {
        if (x === null) return null;
        const k = 4 + ((x - lo) / (hi - lo)) * (h - 4), last = i === values.length - 1;
        return <Rect key={i} x={slot * i} y={h - k} width={bw} height={k} rx={2} fill={last ? c.fill : c.feel.zero} />;
      })}
    </Svg>
  );
}
