// The year. The 2026 review is a page of its own. Sign in to open it.
import { router } from 'expo-router';
import { HUB, REVIEW, WRAP_COPY } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Section, T } from '@/ui/bits';
import { openYearIfSignedIn } from '@/site';
import { dayNow, useStore } from '@/store/store';
import { closedIn, wrapYear } from '@/ui/wrapYear';
import { clock } from '@/ui/words';

export default function Year() {
  const { now, me, book } = useStore(), today = dayNow(now), wrap = wrapYear(now, me, today, (yr) => closedIn(book.days, yr));
  return (
    <Page look="dusk" title={HUB.yearTitle} lead={HUB.year}>
      <Section title={HUB.yearPage} first>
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
