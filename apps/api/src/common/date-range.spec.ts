import { describe, expect, it } from 'vitest';
import { dateRange } from './date-range.js';

describe('dateRange', () => {
  it('usa o fuso de São Paulo e inclui o dia final inteiro', () => {
    expect(dateRange('2026-12-01', '2026-12-01')).toEqual({
      $gte: new Date('2026-12-01T03:00:00.000Z'),
      $lte: new Date('2026-12-02T02:59:59.999Z'),
    });
  });
  it('sem datas não filtra', () => {
    expect(dateRange()).toBeUndefined();
  });
});
