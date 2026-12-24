// How a day felt, as a sun and a horizon. Height says it as well as colour. null is an evening nobody closed.
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { tone } from '@app/core';
import { useSvgId } from './bits';
import { useLook } from './theme';

const Y = [32, 27, 22, 15.5, 12]; // drained to alive
export function Sun({ feel, size = 40 }: { feel: number | null; size?: number }) {
  const c = useLook(), id = useSvgId();
  if (feel === null) return <Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={18.6} r={1.7} fill={c.soft} opacity={0.6} /><Path d="M4 22.6H36" stroke={c.edge} strokeWidth={1.3} /></Svg>;
  const y = Y[Math.round(Math.max(-2, Math.min(2, feel))) + 2], fill = c.feel[tone(feel)];
  const rays = feel >= 1.5 ? [-68, -34, 0, 34, 68].map((a) => { const q = ((a - 90) * Math.PI) / 180, p = (k: number) => `${(20 + k * Math.cos(q)).toFixed(1)} ${(y + k * Math.sin(q)).toFixed(1)}`; return `M${p(10.8)}L${p(14)}`; }).join('') : '';
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" style={{ overflow: 'visible' }}>
      <Defs><ClipPath id={id}><Rect width={40} height={22} /></ClipPath></Defs>
      <Circle cx={20} cy={y} r={8} fill="none" stroke={fill} strokeWidth={1.3} opacity={y > 22 ? 0.95 : 0.45} />
      <G clipPath={`url(#${id})`}><Circle cx={20} cy={y} r={8} fill={fill} /></G>
      {rays ? <Path d={rays} stroke={fill} strokeWidth={2} strokeLinecap="round" /> : null}
      <Path d="M4 22.6H36" stroke={c.edge} strokeWidth={1.3} />
    </Svg>
  );
}
