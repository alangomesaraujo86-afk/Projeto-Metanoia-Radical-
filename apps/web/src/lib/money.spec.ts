import { describe, expect, it } from 'vitest';
import { moneyInput, parseMoney } from './money';

describe('parseMoney', () => {
  it.each([['69,90', 6990], ['1.234,56', 123456], ['69.90', 6990], ['1.234', 123400], ['R$ 5', 500], ['0', 0]])('%s', (text, cents) => {
    expect(parseMoney(text)).toBe(cents);
  });
  it.each(['', 'abc', '-3', '1,234', '1,2,3'])('recusa "%s"', (text) => {
    expect(parseMoney(text)).toBeNull();
  });
  it('formata de volta', () => {
    expect(moneyInput(6990)).toBe('69,90');
    expect(moneyInput(null)).toBe('');
  });
});
