import { useId, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import type { Task } from '@app/core';
import { usePad } from './layout';
import { SANS, SERIF, useLook } from './theme';

const KINDS = {
  title: { fontFamily: SERIF[500], fontSize: 32, lineHeight: 37, letterSpacing: -0.4 },
  dial: { fontFamily: SERIF[500], fontSize: 33, lineHeight: 37, letterSpacing: -0.4 },
  h2: { fontFamily: SERIF[500], fontSize: 21, lineHeight: 26 },
  goal: { fontFamily: SERIF[500], fontSize: 19, lineHeight: 25 },
  line: { fontFamily: SERIF[400], fontSize: 18, lineHeight: 26 },
  body: { fontFamily: SANS[400], fontSize: 16, lineHeight: 24 },
  strong: { fontFamily: SANS[600], fontSize: 16, lineHeight: 22 },
  task: { fontFamily: SANS[500], fontSize: 17, lineHeight: 23 },
  small: { fontFamily: SANS[400], fontSize: 14.5, lineHeight: 21 },
  num: { fontFamily: SANS[600], fontSize: 30, lineHeight: 34, letterSpacing: -0.4 },
} satisfies Record<string, TextStyle>;

export function T({ kind = 'body', soft, center, style, children, ...rest }: { kind?: keyof typeof KINDS; soft?: boolean; center?: boolean; style?: StyleProp<TextStyle>; children: ReactNode } & Omit<React.ComponentProps<typeof Text>, 'style'>) {
  const c = useLook();
  const heading = kind === 'title' || kind === 'dial' || kind === 'h2';
  return <Text accessibilityRole={heading ? 'header' : undefined} {...rest} style={[KINDS[kind], { color: soft ? c.soft : c.ink }, center && { textAlign: 'center' }, style]}>{children}</Text>;
}

export const tap = () => { Haptics.selectionAsync().catch(() => {}); };

export const press = { cursor: Platform.OS === 'web' ? 'pointer' : undefined } as ViewStyle;
export const ring = (c: { accent: string }, focused?: boolean): ViewStyle => focused ? { outlineWidth: 2.5, outlineColor: c.accent, outlineStyle: 'solid', outlineOffset: 2 } : {};
export const hit = (s: object) => s as { pressed: boolean; hovered?: boolean; focused?: boolean };
export function Button({ children, onPress, quiet, disabled, style }: { children: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useLook();
  return (
    <Pressable accessibilityRole="button" aria-disabled={!!disabled} disabled={disabled} onPress={() => { tap(); onPress(); }}
      style={(st) => { const { pressed, hovered, focused } = hit(st); return [s.btn, press, quiet ? { borderWidth: 1.5, borderColor: hovered ? c.accent : c.edge, minHeight: 44 } : { backgroundColor: c.btn }, { opacity: disabled ? 0.45 : pressed ? 0.8 : hovered ? 0.92 : 1 }, ring(c, focused), style]; }}>
      <Text style={{ fontFamily: SANS[quiet ? 500 : 600], fontSize: quiet ? 15 : 16, color: quiet ? c.ink : c.btnInk, textAlign: 'center' }}>{children}</Text>
    </Pressable>
  );
}
export function Chip({ on, onPress, children, dashed }: { on?: boolean; onPress: () => void; children: string; dashed?: boolean }) {
  const c = useLook();
  return (
    <Pressable accessibilityRole="button" aria-selected={!!on} onPress={() => { tap(); onPress(); }}
      style={(st) => { const { pressed, hovered, focused } = hit(st); return [{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 999, borderWidth: 1.5, borderStyle: dashed ? 'dashed' : 'solid', borderColor: on ? c.btn : hovered ? c.accent : c.edge, backgroundColor: on ? c.btn : 'transparent', opacity: pressed ? 0.8 : 1 }, press, ring(c, focused)]; }}>
      <Text style={{ fontFamily: SANS[on ? 600 : 500], fontSize: 15.5, color: on ? c.btnInk : c.ink }}>{children}</Text>
    </Pressable>
  );
}
export const Chips = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, style]}>{children}</View>;

export function Segments<V extends string>({ options, value, onChange, label }: { options: readonly (readonly [V, string])[]; value: V | null; onChange: (v: V) => void; label: string }) {
  const c = useLook();
  return (
    <View accessibilityLabel={label} style={{ flexDirection: 'row', borderWidth: 1.5, borderColor: c.edge, borderRadius: 9, overflow: 'hidden' }}>
      {options.map(([v, name], i) => (
        <Pressable key={v} accessibilityRole="button" aria-selected={v === value} onPress={() => { tap(); onChange(v); }}
          style={(st) => { const { pressed, focused } = hit(st); return [{ flexGrow: 1, flexShrink: 1, minHeight: 44, justifyContent: 'center', paddingHorizontal: options.length > 3 ? 4 : 8, borderLeftWidth: i ? 1.5 : 0, borderColor: c.edge, backgroundColor: v === value ? c.btn : 'transparent', opacity: pressed ? 0.8 : 1 }, press, ring(c, focused)]; }}>
          <Text style={{ textAlign: 'center', fontFamily: SANS[v === value ? 600 : 500], fontSize: options.length > 3 ? 13 : 14.5, color: v === value ? c.btnInk : c.ink }}>{name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Field({ big, label, style, onFocus, onBlur, ...rest }: TextInputProps & { big?: boolean; label?: string }) {
  const c = useLook(), [on, setOn] = useState(false);
  const input = <TextInput placeholderTextColor={c.soft} {...rest} onFocus={(e) => { setOn(true); onFocus?.(e); }} onBlur={(e) => { setOn(false); onBlur?.(e); }}
    style={[{ minHeight: rest.multiline ? 112 : big ? 56 : 46, backgroundColor: c.field, borderBottomWidth: 1.5, borderColor: on ? c.accent : c.edge, borderTopLeftRadius: 5, borderTopRightRadius: 5, paddingHorizontal: 14, paddingVertical: rest.multiline ? 14 : 10, color: c.ink, fontFamily: rest.multiline || big ? SERIF[400] : SANS[400], fontSize: rest.multiline || big ? 19 : 16, textAlignVertical: rest.multiline ? 'top' : 'center' }, on ? ring(c, true) : null, style]} />;
  return label ? <View style={{ gap: 6 }}><T kind="small" style={{ fontFamily: SANS[600], fontSize: 15.5 }}>{label}</T>{input}</View> : input;
}
export function Section({ title, children, first }: { title?: string; children: ReactNode; first?: boolean }) {
  const c = useLook(), pad = usePad();
  return <View style={{ paddingHorizontal: pad, paddingTop: 24, paddingBottom: 26, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth * 2, borderColor: c.line }}>{title ? <T kind="h2" style={{ marginBottom: 6 }}>{title}</T> : null}{children}</View>;
}

export function Check({ state, size = 26 }: { state: Task['state']; size?: number }) {
  const c = useLook();
  return (
    <Svg width={size} height={size} viewBox="0 0 26 26">
      {state === 'done' ? <><Circle cx={13} cy={13} r={12.2} fill={c.btn} /><Path d="M7.6 13.6l3.7 3.7 7.2-8" fill="none" stroke={c.btnInk} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></> : <Circle cx={13} cy={13} r={11.4} fill="none" stroke={c.edge} strokeWidth={1.6} />}
      {state === 'partly' ? <Path d="M13 1.6a11.4 11.4 0 0 0 0 22.8z" fill={c.btn} /> : null}
      {state === 'moved' ? <Path d="M8 13h9.5M14 9l4 4-4 4" fill="none" stroke={c.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {state === 'no' ? <Path d="M8.5 13h9" stroke={c.soft} strokeWidth={1.8} strokeLinecap="round" /> : null}
    </Svg>
  );
}
export const useSvgId = () => useId().replace(/[^a-zA-Z0-9]/g, '');
const s = StyleSheet.create({ btn: { minHeight: 48, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 9, justifyContent: 'center' } });
