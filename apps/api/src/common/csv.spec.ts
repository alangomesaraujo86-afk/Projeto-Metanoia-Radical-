import { describe, expect, it } from 'vitest';
import { toCsv } from './csv.js';

describe('toCsv', () => {
  it('neutraliza fórmulas', () => {
    for (const text of ['=1+1', '+55', '-x', '@cmd']) {
      expect(toCsv(['a'], [[text]])).toContain(`"'${text}"`);
    }
  });
  it('mantém números negativos e escapa aspas', () => {
    const csv = toCsv(['qtd', 'motivo'], [[-3, 'disse "não"; ok']]);
    expect(csv).toBe('﻿"qtd";"motivo"\r\n"-3";"disse ""não""; ok"');
  });
});
