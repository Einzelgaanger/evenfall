import Svg, { Circle, Path } from 'react-native-svg';
import { useLook } from '../theme';

export function Dumbbell({ a, b, lo, hi, width }: { a: number; b: number; lo: number; hi: number; width: number }) {
  const c = useLook(), x = (v: number) => 8 + ((width - 16) * (v - lo)) / (hi - lo), xa = x(a), xb = x(b);
  const fill = hi === 2 ? (b >= a ? c.feel.up2 : c.feel.down2) : c.fill;
  return (
    <Svg width={width} height={26} viewBox={`0 0 ${width} 26`}>
      <Path d={`M8 13H${width - 8}`} stroke={c.line} strokeWidth={1} />
      {lo < 0 ? <Path d={`M${x(0)} 7V19`} stroke={c.edge} strokeWidth={1} /> : null}
      <Path d={`M${xa} 13H${xb}`} stroke={c.feel.zero} strokeWidth={4} />
      <Circle cx={xa} cy={13} r={6} fill={c.bg} stroke={c.ink} strokeWidth={2} />
      <Circle cx={xb} cy={13} r={7} fill={fill} stroke={c.bg} strokeWidth={2} />
    </Svg>
  );
}
