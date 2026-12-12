export const MANUAL_MOVEMENT_TYPES = ['entry', 'sale', 'gift', 'loss', 'return', 'adjustment'] as const;
export const MOVEMENT_TYPES = [...MANUAL_MOVEMENT_TYPES, 'reversal'] as const;

export type ManualMovementType = (typeof MANUAL_MOVEMENT_TYPES)[number];
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  entry: 'Entrada',
  sale: 'Venda',
  gift: 'Brinde ou doação',
  loss: 'Perda ou avaria',
  return: 'Devolução',
  adjustment: 'Ajuste de contagem',
  reversal: 'Estorno',
};
