/** O Brasil não adota horário de verão desde 2019. */
export const TIME_ZONE = 'America/Sao_Paulo';
const OFFSET = '-03:00';

export function dateRange(from?: string, to?: string): { $gte?: Date; $lte?: Date } | undefined {
  if (!from && !to) return undefined;
  return {
    ...(from && { $gte: new Date(`${from}T00:00:00.000${OFFSET}`) }),
    ...(to && { $lte: new Date(`${to}T23:59:59.999${OFFSET}`) }),
  };
}
