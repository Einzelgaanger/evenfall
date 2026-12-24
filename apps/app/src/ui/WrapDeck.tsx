// Full screen, one idea on each card. Thin bars at the top. Next, Back, arrow keys, or a swipe.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { PanResponder, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WRAP_COPY } from '@app/core';
import { hit, press, ring, T } from './bits';
import { leave } from './leave';
import { LookContext, WRAP, WIDE, type WrapTone } from './theme';

export type DeckCard = { id: string; tone: WrapTone; title: string; text?: string; big?: number; body?: ReactNode };

export function WrapDeck({ year, cards, foot }: { year: number; cards: DeckCard[]; foot?: string }) {
  const [at, setAt] = useState(0), i = Math.min(at, Math.max(0, cards.length - 1)), card = cards[i], win = useWindowDimensions(), wide = win.width >= WIDE, pad = useSafeAreaInsets();
  const tone = WRAP[card?.tone ?? 'dusk'], light = card?.tone === 'dawn' || card?.tone === 'day' || card?.tone === 'ember';
  const go = (n: number) => setAt(Math.max(0, Math.min(cards.length - 1, n)));
  const swipe = useMemo(() => PanResponder.create({ onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy), onPanResponderRelease: (_, g) => { if (g.dx < -50) setAt((n) => Math.min(cards.length - 1, n + 1)); if (g.dx > 50) setAt((n) => Math.max(0, n - 1)); } }), [cards.length]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (/INPUT|TEXTAREA/.test((e.target as HTMLElement)?.tagName ?? '')) return;
      if (e.key === 'ArrowRight') setAt((n) => Math.min(cards.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setAt((n) => Math.max(0, n - 1));
      if (e.key === 'Escape') leave();
    };
    if (typeof window !== 'undefined') { window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on); }
  }, [cards.length]);
  if (!card) return null;
  return (
    <LookContext.Provider value={light ? 'day' : 'dusk'}>
      <StatusBar style={light ? 'dark' : 'light'} />
      <View {...swipe.panHandlers} style={{ flex: 1, backgroundColor: tone.bg, paddingTop: pad.top }} accessibilityLabel={`${foot ?? `Your ${year} Wrap`}, card ${i + 1} of ${cards.length}`}>
        <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 16, paddingTop: 12 }}>{cards.map((_, n) => <View key={n} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: tone.ink, opacity: n <= i ? 1 : 0.28 }} />)}</View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 }}>
          <T style={{ color: tone.ink, fontSize: 15 }}>{String(year)}</T>
          <Pressable accessibilityRole="button" onPress={leave} style={(st) => { const { pressed, focused } = hit(st); return [{ minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.7 : 1 }, press, ring({ accent: tone.ink }, focused)]; }}><T kind="strong" style={{ color: tone.ink }}>{WRAP_COPY.close}</T></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 26, paddingVertical: 14, gap: 24, maxWidth: 760, width: '100%', alignSelf: 'center', flexGrow: 1, justifyContent: 'center' }}>
          {card.big !== undefined ? <T style={{ color: tone.ink, fontSize: wide ? 170 : 100, lineHeight: wide ? 153 : 90, fontWeight: '600', letterSpacing: -2 }}>{card.big.toLocaleString('en-GB')}</T> : null}
          <T kind="title" style={{ color: tone.ink, fontSize: wide ? 68 : 44, lineHeight: wide ? 72 : 47 }}>{card.title}</T>
          {card.body}
          {card.text ? <T style={{ color: tone.ink, fontSize: wide ? 21 : 18, maxWidth: 440, opacity: 0.92 }}>{card.text}</T> : null}
        </ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: Math.max(18, pad.bottom), gap: 12 }}>
          <Pressable accessibilityRole="button" disabled={i === 0} onPress={() => go(i - 1)} style={(st) => { const { pressed, focused } = hit(st); return [{ minHeight: 48, paddingHorizontal: 20, borderRadius: 999, borderWidth: 1.5, borderColor: tone.ink, justifyContent: 'center', opacity: i === 0 ? 0.3 : pressed ? 0.8 : 1 }, press, ring({ accent: tone.ink }, focused)]; }}><T kind="strong" style={{ color: tone.ink }}>{WRAP_COPY.back}</T></Pressable>
          {i === cards.length - 1
            ? <Pressable accessibilityRole="button" onPress={leave} style={(st) => { const { pressed, focused } = hit(st); return [{ minHeight: 48, paddingHorizontal: 20, borderRadius: 999, backgroundColor: tone.btn, justifyContent: 'center', opacity: pressed ? 0.8 : 1 }, press, ring({ accent: tone.ink }, focused)]; }}><T kind="strong" style={{ color: tone.btnInk }}>{WRAP_COPY.finish}</T></Pressable>
            : <Pressable accessibilityRole="button" onPress={() => go(i + 1)} style={(st) => { const { pressed, focused } = hit(st); return [{ minHeight: 48, paddingHorizontal: 20, borderRadius: 999, backgroundColor: tone.btn, justifyContent: 'center', opacity: pressed ? 0.8 : 1 }, press, ring({ accent: tone.ink }, focused)]; }}><T kind="strong" style={{ color: tone.btnInk }}>{WRAP_COPY.next}</T></Pressable>}
        </View>
      </View>
    </LookContext.Provider>
  );
}
