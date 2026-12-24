// Which year's Wrap is in reach. It opens on 31 December and never closes, so January still has last year's.
import { before, wrapOpens, type DateKey, type Moment, type Settings } from '@app/core';

export function wrapYear(now: Moment, me: Settings, today: DateKey, closed: (year: number) => boolean) {
  const y = +today.slice(0, 4), opens = wrapOpens(y, me);
  if (!before(now, opens)) return { year: y, open: closed(y), opens };
  const prev = wrapOpens(y - 1, me);
  if (closed(y - 1) && !before(now, prev)) return { year: y - 1, open: true, opens: prev };
  return { year: y, open: false, opens };
}

export const closedIn = (days: { date: string; closed: boolean }[], year: number) => days.some((d) => d.closed && d.date.startsWith(String(year)));
