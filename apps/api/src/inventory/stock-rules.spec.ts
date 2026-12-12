import { describe, expect, it } from 'vitest';
import { assertReversible, resolveDelta } from './stock-rules.js';

describe('resolveDelta', () => {
  it('entrada e devolução somam', () => {
    expect(resolveDelta('entry', 5, 2)).toBe(5);
    expect(resolveDelta('return', 1, 0)).toBe(1);
  });
  it('venda, brinde e perda subtraem', () => {
    expect(resolveDelta('sale', 2, 2)).toBe(-2);
    expect(resolveDelta('gift', 1, 3)).toBe(-1);
    expect(resolveDelta('loss', 3, 3)).toBe(-3);
  });
  it('nunca deixa o estoque negativo', () => {
    expect(() => resolveDelta('sale', 3, 2)).toThrow(/Estoque insuficiente/);
  });
  it('ajuste usa a quantidade contada', () => {
    expect(resolveDelta('adjustment', 7, 10)).toBe(-3);
    expect(resolveDelta('adjustment', 0, 4)).toBe(-4);
  });
  it('ajuste igual ao saldo é recusado', () => {
    expect(() => resolveDelta('adjustment', 4, 4)).toThrow(/igual/);
  });
  it.each([0, -1, 1.5, Number.NaN, 2_000_000])('recusa quantidade %s', (quantity) => {
    expect(() => resolveDelta('entry', quantity, 10)).toThrow();
  });
});

describe('assertReversible', () => {
  it('aceita movimentação comum', () => {
    expect(() => assertReversible({ type: 'sale', reversedBy: null })).not.toThrow();
  });
  it('recusa estornar duas vezes', () => {
    expect(() => assertReversible({ type: 'sale', reversedBy: 'abc' })).toThrow(/já foi estornada/);
  });
  it('recusa estornar um estorno', () => {
    expect(() => assertReversible({ type: 'reversal' })).toThrow(/estorno/);
  });
});
