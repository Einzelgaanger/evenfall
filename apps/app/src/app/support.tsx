// People who pick up. The words and numbers are in @app/core, support.ts. Never log that someone opened this.
import { Linking, View } from 'react-native';
import { linesFor, SUPPORT } from '@app/core';
import { leave } from '@/ui/leave';
import { Page } from '@/ui/Page';
import { Button, T } from '@/ui/bits';
import { PAD } from '@/ui/theme';

export default function Support() {
  const here = linesFor(Intl.DateTimeFormat().resolvedOptions().timeZone);
  return (
    <Page look="dusk" title={SUPPORT.title}>
      <View style={{ paddingHorizontal: PAD, gap: 22 }}>
        <T style={{ fontSize: 18, lineHeight: 27 }}>{SUPPORT.text}</T>
        {here?.lines.map((l) => <View key={l.dial} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><View style={{ flex: 1 }}><T kind="strong">{l.who}</T><T kind="small" soft>{l.when}</T></View><Button quiet onPress={() => void Linking.openURL(`tel:${l.dial}`)}>{l.number}</Button></View>)}
        <T>{SUPPORT.danger}</T>
        <Button quiet style={{ alignSelf: 'flex-start' }} onPress={() => void Linking.openURL(SUPPORT.elsewhere.url)}>{SUPPORT.elsewhere.label}</Button>
        <Button onPress={() => leave()}>Go back</Button>
      </View>
    </Page>
  );
}
