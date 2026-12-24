// The top of Today. The sun crosses from six in the morning until the evening opens, then sits on the horizon until the day is closed.
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { dayArc, onArc } from '@app/core';
import { T, useSvgId } from './bits';
import { useLook } from './theme';

const R = 150, CX = 195, CY = 196;
export function Dial({ minutes, opens, evening, closed, title, sub }: { minutes: number; opens: number; evening: boolean; closed: boolean; title: string; sub: string }) {
  const c = useLook(), id = useSvgId();
  const sun = evening ? { x: CX + R, y: closed ? CY + 30 : CY } : onArc(dayArc(minutes, opens), CX, CY, R);
  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width="100%" height={200} viewBox="0 0 390 200">
        <Defs>
          <ClipPath id={id + 'c'}><Rect x={-400} y={-60} width={1200} height={CY + 60} /></ClipPath>
          <RadialGradient id={id + 'g'} cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor={c.sun} stopOpacity={0.55} /><Stop offset="1" stopColor={c.sun} stopOpacity={0} /></RadialGradient>
        </Defs>
        <Path d={`M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}`} fill="none" stroke={c.edge} strokeWidth={1.5} strokeDasharray="1 7" strokeLinecap="round" />
        <G clipPath={`url(#${id}c)`}>{evening && !closed ? <Circle cx={sun.x} cy={CY} r={92} fill={`url(#${id}g)`} /> : null}<Circle cx={sun.x} cy={sun.y} r={21} fill={c.sun} /></G>
        <Path d={`M-400 ${CY}H800`} stroke={c.edge} strokeWidth={1.5} />
      </Svg>
      <View style={{ position: 'absolute', bottom: 16, left: 64, right: 64 }}><T kind="dial" center>{title}</T><T center style={{ marginTop: 6 }}>{sub}</T></View>
    </View>
  );
}
export function SkyGradient() {
  const c = useLook(), id = useSvgId();
  return <Svg style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} width="100%" height="100%" preserveAspectRatio="none"><Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c.sky1} /><Stop offset="1" stopColor={c.sky2} /></LinearGradient></Defs><Rect width="100%" height="100%" fill={`url(#${id})`} /></Svg>;
}
