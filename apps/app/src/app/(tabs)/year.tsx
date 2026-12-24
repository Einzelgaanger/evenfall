// The year. The 2026 review is a page of its own. Sign in to open it.
import { router } from 'expo-router';
import { HUB, PLAN, REVIEW, WRAP_COPY, yearPack } from '@app/core';
import { View } from 'react-native';
import { Page } from '@/ui/Page';
import { Button, Section, T } from '@/ui/bits';
import { openYearIfSignedIn } from '@/site';
import { dayNow, useStore } from '@/store/store';
import { closedIn, wrapYear } from '@/ui/wrapYear';
import { clock } from '@/ui/words';

export default function Year() {
  const { now, me, book } = useStore(), today = dayNow(now), wrap = wrapYear(now, me, today, (yr) => closedIn(book.days, yr)), pack = yearPack(book, wrap.year, today);
  return (
    <Page look="dusk" title={HUB.yearTitle} lead={HUB.year}>
      <Section title={`${pack.year} so far`} first>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {[['Evenings closed', `${pack.evenings}`], [PLAN.doneRate, pack.three.rate], ['Goals done', pack.set ? `${pack.done} of ${pack.set}` : '–'], ['Lines written', `${pack.lines}`]].map(([h, v]) => <View key={h} style={{ width: '50%', paddingVertical: 10 }}><T kind="small" soft>{h}</T><T kind="strong">{v}</T></View>)}
        </View>
      </Section>
      <Section title={HUB.yearPage}>
        <T soft>{HUB.yearPageHelp}</T>
        <Button style={{ alignSelf: 'flex-start', marginTop: 16 }} onPress={() => void openYearIfSignedIn(() => router.push({ pathname: '/sign-in', params: { next: 'year' } }))}>{HUB.openYear}</Button>
      </Section>
      <Section title={REVIEW.year.name}>
        <T soft>{HUB.yearLater} {REVIEW.year.minutes}.</T>
      </Section>
      <Section title={`Your ${wrap.year} Wrap`}>
        {wrap.open ? <><T soft>{WRAP_COPY.ready}</T><Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => router.push('/wrap')}>{WRAP_COPY.open}</Button></> : <T soft>{`Opens 31 Dec at ${clock(wrap.opens.minutes)}. ${WRAP_COPY.needs}`}</T>}
      </Section>
    </Page>
  );
}
