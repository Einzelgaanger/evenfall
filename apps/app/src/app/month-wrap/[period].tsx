// After a month is closed: four cards. Evenings, the sky, the month's name with its line, and the best pattern if there is one.
import { useMemo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { digest, factorsFor, firstDay, lastDay, PATTERN, patterns, signed, WRAP_COPY } from '@app/core';
import { T } from '@/ui/bits';
import { Dumbbell } from '@/ui/charts/Dumbbell';
import { leave } from '@/ui/leave';
import { Sky } from '@/ui/Sky';
import { WRAP } from '@/ui/theme';
import { WrapDeck, type DeckCard } from '@/ui/WrapDeck';
import { monthName } from '@/ui/words';
import { dayNow, useStore } from '@/store/store';

export default function MonthWrap() {
  const { period } = useLocalSearchParams<{ period: string }>(), { book, me, now } = useStore(), today = dayNow(now);
  const month = book.months.find((m) => m.period === period), width = Math.min(708, useWindowDimensions().width - 52);
  const cards = useMemo(() => {
    if (!month) return [];
    const from = firstDay('month', period), to = lastDay('month', period), d = digest(book, from, to, today);
    const line = month.star ? book.days.find((x) => x.date === month.star)?.line : '';
    const rated = book.days.filter((x) => x.closed && x.feel !== null && x.date <= to);
    const found = !me.hideFeel && rated.length >= PATTERN.evenings ? patterns(rated, factorsFor(book, rated))[0] : undefined;
    const list: DeckCard[] = [
      { id: 'evenings', tone: 'night', big: d.evenings, title: d.evenings === 1 ? 'evening closed' : 'evenings closed', text: `Out of ${d.possible}.` },
    ];
    if (!me.hideFeel) list.push({ id: 'sky', tone: 'night', title: WRAP_COPY.felt, text: 'One ray for each day. Out is a better day, in is a harder one.', body: <Sky days={book.days} from={from} to={to} today={today} width={width} /> });
    list.push({ id: 'name', tone: 'dawn', title: month.name || monthName(period), text: line || undefined, body: month.name ? <T kind="small" style={{ color: WRAP.dawn.soft }}>{monthName(period)}</T> : null });
    if (found) list.push({ id: 'pattern', tone: 'dusk', title: found.gap > 0 ? 'Your better days had something in common' : 'Your harder days had something in common', text: 'This is what went together. It can’t say what caused what.', body: <View><T style={{ color: WRAP.dusk.ink, fontSize: 19 }}>{found.name}</T><Dumbbell a={found.without} b={found.withIt} lo={-2} hi={2} width={width} /><T kind="small" style={{ color: WRAP.dusk.soft }}>{`${signed(found.withIt)} with, ${signed(found.without)} without`}</T></View> });
    return list;
  }, [book, me.hideFeel, month, period, today, width]);
  if (!month) return <View style={{ flex: 1, backgroundColor: WRAP.dusk.bg, padding: 24, justifyContent: 'center' }}><Pressable accessibilityRole="button" onPress={leave}><T kind="title" style={{ color: WRAP.dusk.ink }}>This month isn’t closed yet.</T></Pressable></View>;
  return <WrapDeck year={+period.slice(0, 4)} cards={cards} foot={month.name || monthName(period)} />;
}
