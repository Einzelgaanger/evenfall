import { firstDay, lastDay, weekday, type DateKey, type Kind } from '@app/core';
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const dayOf = (d: DateKey) => WEEKDAYS[weekday(d)];
export const short = (d: DateKey) => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}`;
export const long = (d: DateKey) => `${dayOf(d)} ${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]}`;
export const monthName = (period: string) => MONTHS[+period.slice(5, 7) - 1]; // "2027-01"
export const nameOf = (kind: Kind, period: string) => // "Tuesday 8 September", "Week to Sunday 13 September", "October 2026", "July to September", "2026"
  kind === 'day' ? long(period) : kind === 'week' ? `Week to ${long(period)}` : kind === 'month' ? `${monthName(period)} ${period.slice(0, 4)}` : kind === 'quarter' ? `${monthName(firstDay(kind, period))} to ${monthName(lastDay(kind, period))}` : period;
export const clock = (m: number) => { const h = Math.floor(m / 60) % 24, n = m % 60; return `${h % 12 || 12}${n ? ':' + String(n).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
export const until = (mins: number) => { if (mins < 60) return `${Math.max(1, mins)} min`; if (mins < 1200) { const h = Math.floor(mins / 60), m = mins % 60; return m ? `${h} h ${m} min` : `${h} h`; } const d = Math.round(mins / 1440); return d === 1 ? '1 day' : d < 21 ? `${d} days` : d < 70 ? `${Math.round(d / 7)} weeks` : `${Math.round(d / 30.4)} months`; };
export const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
