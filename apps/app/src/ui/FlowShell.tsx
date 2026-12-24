// The frame every review sits in. The sun goes down as you go, and the light goes with it.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { useAnimatedProps, useDerivedValue, useReducedMotion, withTiming } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, hit, press, ring, T, useSvgId } from './bits';
import { LookContext, LOOKS } from './theme';

const Sun = Animated.createAnimatedComponent(Circle);
const mix = (n: number) => { const a = [20, 71, 74], b = [10, 42, 46]; return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * n)).join(',')})`; };
export function FlowShell({ step, of, title, help, children, back, onBack, next, onNext, ready = true, other, later }: { step: number; of: number; title: string; help?: string; children?: ReactNode; back: string; onBack?: () => void; next: string; onNext: () => void; ready?: boolean; other?: { label: string; onPress: () => void }; later?: () => void }) {
  const c = LOOKS.dusk, pad = useSafeAreaInsets(), id = useSvgId(), still = useReducedMotion(), n = (step + 0.5) / of, t = useDerivedValue(() => (still ? n : withTiming(n, { duration: 700 })), [n, still]);
  const at = useAnimatedProps(() => ({ cx: 75 - 48 * Math.cos(Math.PI * t.value), cy: 56 - 48 * Math.sin(Math.PI * t.value) }));
  return (
    <LookContext.Provider value="dusk">
      <View style={{ flex: 1, backgroundColor: mix(n), paddingTop: pad.top }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 14, paddingTop: 10 }}>
          <Pressable accessibilityRole="button" disabled={!onBack} onPress={onBack} style={(st) => { const { pressed, focused } = hit(st); return [{ width: 86, minHeight: 44, justifyContent: 'center', paddingHorizontal: 6, opacity: pressed ? 0.7 : 1 }, press, ring(c, focused)]; }}>{onBack ? <T soft>{back}</T> : null}</Pressable>
          <View accessible accessibilityLabel={`Step ${step + 1} of ${of}`} style={{ flex: 1, alignItems: 'center' }}>
            <Svg width={150} height={62} viewBox="0 0 150 62"><Defs><ClipPath id={id}><Rect x={-50} y={-40} width={250} height={96} /></ClipPath></Defs><Path d="M27 56A48 48 0 0 1 123 56" fill="none" stroke={c.edge} strokeWidth={1.4} strokeDasharray="0.5 5" strokeLinecap="round" /><Path d="M8 56H142" stroke={c.edge} strokeWidth={1.4} /><G clipPath={`url(#${id})`}><Sun animatedProps={at} r={9} fill={c.accent} /></G></Svg>
          </View>
          <Pressable accessibilityRole="button" accessibilityHint="It stays open. Come back when you like." disabled={!later} onPress={later} style={(st) => { const { pressed, focused } = hit(st); return [{ width: 86, minHeight: 44, justifyContent: 'center', paddingHorizontal: 6, opacity: pressed ? 0.7 : 1 }, press, ring(c, focused)]; }}>{later ? <T soft style={{ textAlign: 'right' }}>Later</T> : null}</Pressable>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 30, width: '100%', maxWidth: 640, alignSelf: 'center' }} keyboardShouldPersistTaps="handled"><T kind="title" style={{ fontSize: 30, lineHeight: 35 }}>{title}</T>{help ? <T soft style={{ marginTop: 8, fontSize: 16.5 }}>{help}</T> : null}<View style={{ marginTop: 24 }}>{children}</View></ScrollView>
        <View style={{ borderTopWidth: 1, borderColor: c.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(18, pad.bottom), gap: 10, width: '100%', maxWidth: 640, alignSelf: 'center' }}><Button disabled={!ready} onPress={onNext}>{next}</Button>{other ? <Button quiet onPress={other.onPress}>{other.label}</Button> : null}</View>
      </View>
    </LookContext.Provider>
  );
}
