import { Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { router, Tabs } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP, tonight } from '@app/core';
import { BAR, SANS, SERIF, WIDE } from '@/ui/theme';
import { closedIn, wrapYear } from '@/ui/wrapYear';
import { dayNow, useStore } from '@/store/store';

const TABS = [['index', 'Today'], ['goals', 'Goals'], ['progress', 'Progress'], ['reviews', 'Reviews'], ['year', 'Year']] as const;
function Icon({ name, on }: { name: (typeof TABS)[number][0]; on: boolean }) {
  const ink = on ? '#ffffff' : '#b5d0cd', p = { fill: 'none', stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }, sun = on ? { ...p, fill: '#ff8d69', stroke: '#ff8d69' } : p;
  return (
    <Svg width={30} height={24} viewBox="0 0 30 24">
      {name === 'index' ? <><Path {...sun} d="M9 17a6 6 0 0 1 12 0z" /><Path {...p} d="M3 17.4H27M15 4v3M6 8l2 2M24 8l-2 2" /></> : null}
      {name === 'goals' ? <><Path {...p} d="M3 20A12 12 0 0 1 27 20M8 20a7 7 0 0 1 14 0" /><Circle {...sun} cx={15} cy={19} r={1.8} /></> : null}
      {name === 'progress' ? <><Path {...p} d="M4 17l-1-1M7.5 11L5 9M12 8.5L11 4M18 8.5L19 4M22.5 11L25 9M26 17l1-1" /><Path {...sun} d="M10 20a5 5 0 0 1 10 0z" /></> : null}
      {name === 'reviews' ? <><Path {...p} d="M15.5 6H26M15.5 13H26M15.5 20H26M3.5 13.6a3.4 3.4 0 0 1 6.8 0zM3.5 20.6a3.4 3.4 0 0 1 6.8 0z" /><Path {...sun} d="M3.5 6.6a3.4 3.4 0 0 1 6.8 0z" /></> : null}
      {name === 'year' ? <><Path {...p} d="M4 18A11 11 0 0 1 26 18" /><Path {...p} d="M3 18.4H27" /><Circle {...sun} cx={15} cy={11} r={3.2} /></> : null}
    </Svg>
  );
}
export default function TabsLayout() {
  const wide = useWindowDimensions().width >= WIDE, pad = useSafeAreaInsets(), { me, now, done, book } = useStore();
  const t = tonight(now, me, done), waiting = t.dayState === 'open' || t.waiting.length > 0 || wrapYear(now, me, dayNow(now), (y) => closedIn(book.days, y)).open;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarPosition: wide ? 'left' : 'bottom' }}
      tabBar={({ state, navigateToTab }) => (
        <View style={wide ? { width: 214, backgroundColor: BAR, paddingTop: 20, paddingHorizontal: 12, gap: 2 } : { flexDirection: 'row', backgroundColor: BAR, paddingBottom: Math.max(6, pad.bottom), paddingHorizontal: 6 }}>
          {wide ? <Text style={{ fontFamily: SERIF[500], fontSize: 21, color: '#fff', paddingHorizontal: 12, paddingBottom: 18 }}>{APP.name}</Text> : null}
          {TABS.map(([name, label]) => {
            const route = state.routes.find((r) => r.name === name)!, on = state.routes[state.index].key === route.key;
            return (
              <Pressable key={name} accessibilityRole="tab" aria-selected={on} accessibilityState={{ selected: on }} onPress={() => navigateToTab(route.key)}
                style={wide ? { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 46, borderRadius: 9, backgroundColor: on ? '#12413f' : 'transparent', cursor: Platform.OS === 'web' ? 'pointer' : undefined } : { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingTop: 7, paddingBottom: 5, gap: 1, cursor: Platform.OS === 'web' ? 'pointer' : undefined }}>
                <View>
                  <Icon name={name} on={on} />
                  {name === 'reviews' && waiting ? <View style={{ position: 'absolute', top: -1, right: -5, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ff8d69' }} /> : null}
                </View>
                <Text numberOfLines={1} style={{ fontFamily: SANS[on ? 600 : 500], fontSize: wide ? 16 : 12, color: on ? '#fff' : '#b5d0cd' }}>{label}</Text>
              </Pressable>
            );
          })}
          {wide ? <Pressable accessibilityRole="button" accessibilityLabel="You and your settings" onPress={() => router.push('/you')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 46, marginTop: 22, borderTopWidth: 1, borderColor: '#1d4c50', cursor: Platform.OS === 'web' ? 'pointer' : undefined }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: '#6fa5a2', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: SANS[600], color: '#fff' }}>{(me.name[0] ?? '').toUpperCase()}</Text></View>
            <Text style={{ fontFamily: SANS[500], fontSize: 16, color: '#b5d0cd' }}>{me.name || 'You'}</Text>
          </Pressable> : null}
        </View>
      )}>
      {TABS.map(([name, title]) => <Tabs.Screen key={name} name={name} options={{ title }} />)}
    </Tabs>
  );
}
