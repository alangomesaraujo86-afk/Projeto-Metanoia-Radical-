import { DomainError } from '../common/domain-error.js';
import type { MovementType } from './movement-types.js';

export const MAX_QUANTITY = 1_000_000;

/**
 * Variação de estoque de uma movimentação. No ajuste, `quantity` é a quantidade
 * contada na prateleira; nos demais tipos, quantas unidades se movem.
 */
export function resolveDelta(type: MovementType, quantity: number, current: number): number {
  if (type === 'reversal') throw new DomainError('Estornos são gerados a partir da movimentação original.');

  const minimum = type === 'adjustment' ? 0 : 1;
  if (!Number.isInteger(quantity) || quantity < minimum || quantity > MAX_QUANTITY) {
    throw new DomainError(`Informe uma quantidade inteira entre ${minimum} e ${MAX_QUANTITY}.`);
  }

  if (type === 'adjustment') {
    if (quantity === current) throw new DomainError('A contagem é igual ao saldo atual; nada a ajustar.');
    return quantity - current;
  }

  if (type === 'entry' || type === 'return') return quantity;

  assertEnoughStock(current, -quantity);
  return -quantity;
}

export function assertEnoughStock(current: number, delta: number): void {
  if (current + delta < 0) {
    throw new DomainError(`Estoque insuficiente: há ${current} e a operação retira ${-delta}.`, 409);
  }
}

export function assertReversible(movement: { type: MovementType; reversedBy?: unknown }): void {
  if (movement.type === 'reversal') throw new DomainError('Um estorno não pode ser estornado.', 409);
  if (movement.reversedBy) throw new DomainError('Essa movimentação já foi estornada.', 409);
}
