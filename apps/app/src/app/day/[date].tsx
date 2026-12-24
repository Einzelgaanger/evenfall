import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { feelWord, GENERAL, hours, WEEKLY_GLAD } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Check, Section, T } from '@/ui/bits';
import { Sun } from '@/ui/Sun';
import { leave } from '@/ui/leave';
import { long } from '@/ui/words';
import { useStore } from '@/store/store';

const asked = (id: string) => GENERAL.find((q) => q.id === id)?.text ?? (id === WEEKLY_GLAD.id ? WEEKLY_GLAD.text : 'The question');
export default function OneDay() {
  const { date } = useLocalSearchParams<{ date: string }>(), { book, day, me } = useStore(), r = day(date);
  const name = (id: string) => book.things.find((t) => t.id === id)?.name ?? id, who = (id: string) => book.people.find((p) => p.id === id)?.name ?? id;
  return (
    <Page look="dusk">
      <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
        <Pressable accessibilityRole="button" onPress={leave} style={{ minHeight: 44, justifyContent: 'center' }}><T soft>Back</T></Pressable>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center', marginTop: 8 }}>{me.hideFeel ? null : <Sun feel={r.closed ? r.feel : null} size={76} />}<View style={{ flex: 1 }}><T kind="title">{long(date)}</T><T soft>{r.closed ? `${me.hideFeel ? 'Closed' : feelWord(r.feel ?? 0)}${r.sleep !== null ? `. Slept ${hours(r.sleep)}` : ''}.` : 'Not closed.'}</T></View></View>
        {r.line ? <T kind="line" style={{ fontSize: 25, lineHeight: 35, marginTop: 26 }}>{r.line}</T> : null}
      </View>
      {r.three.length ? <Section title="The three">{r.three.map((t) => { const g = t.goal && book.goals.find((x) => x.id === t.goal); return <View key={t.id} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10 }}><Check state={t.state} /><View style={{ flex: 1 }}><T kind="task">{t.text}</T>{g ? <T kind="small" soft>{`Part of “${g.text}”`}</T> : null}</View></View>; })}</Section> : null}
      {Object.keys(r.marks).length ? <Section title="Marks"><T>{Object.keys(r.marks).map((k) => book.marks.find((m) => m.id === k)?.name).filter(Boolean).join(', ')}</T></Section> : null}
      {r.things.length ? <Section title="What got the day"><T>{r.things.map(name).join(', ')}</T></Section> : null}
      {r.people.length ? <Section title="Who was in it"><T>{r.people.map(who).join(', ')}</T></Section> : null}
      {r.asked?.answer ? <Section title={asked(r.asked.id)}><T kind="line">{r.asked.answer}</T></Section> : null}
      {r.closed ? <View style={{ padding: 20 }}><Button quiet onPress={() => router.push({ pathname: '/review/[date]', params: { date } })}>Change this day</Button></View> : null}
    </Page>
  );
}
