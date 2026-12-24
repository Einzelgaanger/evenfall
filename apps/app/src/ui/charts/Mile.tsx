import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Milestone } from '@app/core';
import { T } from '../bits';
import { useLook } from '../theme';
import { short } from '../words';

export function Mile({ m }: { m: Milestone }) {
  const c = useLook(), r = 34, a = Math.PI * (1 - m.now / m.of), x = 38 + r * Math.cos(a), y = 39 - r * Math.sin(a), full = !!m.at;
  return (
    <View style={{ width: 148 }}>
      <Svg width={76} height={42} viewBox="0 0 76 42">
        {full ? <><Path d="M16 39A22 22 0 0 1 60 39Z" fill={c.accent} />{Array.from({ length: 9 }, (_, i) => { const q = Math.PI * (1 - (i + 0.5) / 9); return <Path key={i} d={`M${38 + 27 * Math.cos(q)} ${39 - 27 * Math.sin(q)}L${38 + 35 * Math.cos(q)} ${39 - 35 * Math.sin(q)}`} stroke={c.accent} strokeWidth={2.4} strokeLinecap="round" />; })}</> : <><Path d="M4 39A34 34 0 0 1 72 39" fill="none" stroke={c.track} strokeWidth={5} />{m.now ? <Path d={`M4 39A34 34 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`} fill="none" stroke={c.fill} strokeWidth={5} /> : null}</>}
        <Path d="M0 40H76" stroke={c.edge} strokeWidth={1.5} />
      </Svg>
      <T kind="strong" style={{ fontSize: 15.5, lineHeight: 20, marginTop: 8 }}>{m.name}</T>
      <T kind="small" soft>{full ? short(m.at!) : `${m.now} of ${m.of}`}</T>
    </View>
  );
}
