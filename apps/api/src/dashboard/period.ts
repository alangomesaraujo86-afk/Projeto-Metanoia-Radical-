import { TIME_ZONE } from '../common/date-range.js';

const day = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });

export function periodDays(length: number, now = new Date()): string[] {
  return Array.from({ length }, (_, index) => day.format(new Date(now.getTime() - (length - 1 - index) * 86_400_000)));
}
