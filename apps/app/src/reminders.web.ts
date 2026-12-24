// The browser can't plan notifications ahead, so the website offers a weekly email instead (guide, section 10).
import type { Kind, Moment, Settings } from '@app/core';
export const allowReminders = async () => false;
export const planReminders = async (_now: Moment, _s: Settings, _done: (k: Kind, p: string) => boolean) => {};
export const onReminderPressed = (_go: (kind: Kind, period: string) => void) => () => {};
