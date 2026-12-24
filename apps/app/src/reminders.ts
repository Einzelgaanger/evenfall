// One nudge an evening, planned ahead on the phone itself. No server, no push token, and nothing personal in the words.
// reminders() in @app/core decides which evenings. This file only hands the list to the phone.
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { NUDGE, reminders, type Kind, type Moment, type Settings } from '@app/core';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) }); // the app is already open

const CHANNEL = 'evening';
const at = (m: Moment) => new Date(+m.date.slice(0, 4), +m.date.slice(5, 7) - 1, +m.date.slice(8, 10), Math.floor(m.minutes / 60), m.minutes % 60);

// Ask only after the first evening is closed, when it's clear what the nudge is for. Android needs the channel first.
export async function allowReminders() {
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Evening', importance: Notifications.AndroidImportance.DEFAULT });
  const had = await Notifications.getPermissionsAsync();
  return had.granted || (had.canAskAgain && (await Notifications.requestPermissionsAsync()).granted);
}

let last: Promise<unknown> = Promise.resolve();
export function planReminders(now: Moment, s: Settings, done: (k: Kind, p: string) => boolean) {
  last = last.catch(() => {}).then(async () => { // one plan at a time, or two could overlap and double up
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const r of reminders(now, s, done)) {
      await Notifications.scheduleNotificationAsync({ content: { ...NUDGE[r.kind], data: { kind: r.kind, period: r.period } }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at(r.at), channelId: CHANNEL } });
    }
  });
  return last;
}
// Pressing one opens that review.
export const onReminderPressed = (go: (kind: Kind, period: string) => void) => {
  const sub = Notifications.addNotificationResponseReceivedListener((e) => { const d = e.notification.request.content.data as { kind?: Kind; period?: string }; if (d.kind && d.period) go(d.kind, d.period); });
  return () => sub.remove();
};
