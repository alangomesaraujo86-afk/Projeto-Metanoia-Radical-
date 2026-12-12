import { shortDay } from '@/lib/format';
import type { DashboardData } from '@/lib/types';

export interface Bucket {
  label: string;
  title: string;
  incoming: number;
  outgoing: number;
}

const month = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

/** Períodos longos são agrupados por semana ou mês para as barras continuarem legíveis. */
export function toBuckets(daily: DashboardData['daily']): Bucket[] {
  const byMonth = daily.length > 120;
  const size = daily.length > 45 ? 7 : 1;
  const groups = new Map<string, DashboardData['daily']>();
  daily.forEach((day, index) => {
    // As semanas são contadas de hoje para trás.
    const key = byMonth ? day.date.slice(0, 7) : String(Math.floor((daily.length - 1 - index) / size));
    groups.set(key, [...(groups.get(key) ?? []), day]);
  });

  return [...groups.values()].map((days) => {
    const first = days[0]!.date;
    const last = days.at(-1)!.date;
    const label = byMonth ? month.format(new Date(`${first}T12:00:00Z`)).replace('.', '') : shortDay(first);
    return {
      label,
      title: byMonth ? `${label}/${first.slice(0, 4)}` : first === last ? shortDay(first) : `${shortDay(first)} a ${shortDay(last)}`,
      incoming: days.reduce((sum, day) => sum + day.incoming, 0),
      outgoing: days.reduce((sum, day) => sum + day.outgoing, 0),
    };
  });
}
