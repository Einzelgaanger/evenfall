import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useHold, usePad } from './layout';
import { LookContext, LOOKS, type LookName } from './theme';
import { T } from './bits';

export function Page({ look, title, lead, children, flush }: { look: LookName; title?: string; lead?: string; children: ReactNode; flush?: boolean }) {
  const pad = useSafeAreaInsets(), side = usePad(), hold = useHold();
  return (
    <LookContext.Provider value={look}>
      <StatusBar style={LOOKS[look].dark ? 'light' : 'dark'} />
      <ScrollView style={{ flex: 1, backgroundColor: LOOKS[look].bg }} contentContainerStyle={{ paddingTop: flush ? 0 : pad.top, paddingBottom: 40 + pad.bottom, alignItems: hold ? 'center' : undefined }} keyboardShouldPersistTaps="handled">
        <View style={{ width: '100%', maxWidth: hold ? 640 : undefined }}>
          {title ? <View style={{ paddingHorizontal: side, paddingTop: 22, paddingBottom: 16 }}><T kind="title">{title}</T>{lead ? <T soft style={{ marginTop: 8, fontSize: 17 }}>{lead}</T> : null}</View> : null}
          {children}
        </View>
      </ScrollView>
    </LookContext.Provider>
  );
}
