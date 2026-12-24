import { View } from 'react-native';
import { signed, tone, type Count } from '@app/core';
import { T } from '../bits';
import { useLook } from '../theme';

export function Counts({ rows, hideFeel }: { rows: Count[]; hideFeel?: boolean }) {
  const c = useLook(), top = Math.max(...rows.map((r) => r.days), 1);
  return (
    <View style={{ gap: 13, marginTop: 14 }}>
      {rows.map((r) => (
        <View key={r.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
            <T style={{ flex: 1, fontSize: 15.5 }}>{r.name}</T>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <T kind="strong" style={{ fontSize: 15.5 }}>{r.days.toLocaleString('en-GB')}</T>
              {hideFeel || r.feel === null ? null : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.feel[tone(r.feel)] }} /><T kind="small" soft>{signed(r.feel)}</T></View>}
            </View>
          </View>
          <View style={{ height: 9, borderTopRightRadius: 4, borderBottomRightRadius: 4, backgroundColor: c.track, marginTop: 3 }}>
            <View style={{ height: 9, width: `${Math.max(1.5, (100 * r.days) / top)}%`, borderTopRightRadius: 4, borderBottomRightRadius: 4, backgroundColor: c.fill }} />
          </View>
        </View>
      ))}
    </View>
  );
}
