// The dawn band at the top of sign-in. The sun sits on the half circle, and moves unless the phone asks for less motion.
import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { onArc } from '@app/core';
import { useSvgId } from './bits';
import { useHold } from './layout';
import { LOOKS } from './theme';

export function SignSky() {
  const c = LOOKS.day, id = useSvgId(), still = useReducedMotion(), hold = useHold(), win = useWindowDimensions().width;
  const w = Math.max(280, hold ? Math.min(640, win) : win), R = Math.min(200, Math.max(110, w * 0.28)), CX = w / 2, CY = R + 28, h = CY + 32;
  const [t, setT] = useState(0.42);
  useEffect(() => {
    if (still) return;
    let frame = 0, start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const u = ((now - start) / 16000) % 2;
      setT(u < 1 ? u : 2 - u);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still]);
  const sun = onArc(still ? 0.42 : t, CX, CY, R);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: h, backgroundColor: c.sky2 }}>
      <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c.sky1} /><Stop offset="1" stopColor={c.sky2} /></LinearGradient>
          <ClipPath id={id + 'c'}><Rect x={-40} y={-40} width={w + 80} height={CY + 40} /></ClipPath>
        </Defs>
        <Rect width={w} height={h} fill={`url(#${id})`} />
        <Path d={`M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}`} fill="none" stroke={c.edge} strokeWidth={1.5} strokeDasharray="1 7" strokeLinecap="round" />
        <G clipPath={`url(#${id}c)`}><Circle cx={sun.x} cy={sun.y} r={18} fill={c.sun} /></G>
        <Path d={`M0 ${CY}H${w}`} stroke={c.edge} strokeWidth={1.5} />
      </Svg>
    </View>
  );
}
