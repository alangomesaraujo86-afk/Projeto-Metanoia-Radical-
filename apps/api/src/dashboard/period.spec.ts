import { describe, expect, it } from 'vitest';
import { periodDays } from './period.js';

describe('periodDays', () => {
  it('lista os dias no fuso de São Paulo, terminando hoje', () => {
    expect(periodDays(3, new Date('2026-12-05T01:30:00Z'))).toEqual(['2026-12-02', '2026-12-03', '2026-12-04']);
  });
});
