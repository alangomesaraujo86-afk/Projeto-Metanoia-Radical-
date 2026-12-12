import { z } from 'zod';
import { isoDay, objectId, pageQuery } from '../common/schemas.js';
import { MANUAL_MOVEMENT_TYPES, MOVEMENT_TYPES } from './movement-types.js';
import { MAX_QUANTITY } from './stock-rules.js';

const reason = z.string().trim().max(240);

export const movementDto = z
  .object({
    variantId: objectId,
    type: z.enum(MANUAL_MOVEMENT_TYPES),
    quantity: z.number().int().min(0).max(MAX_QUANTITY),
    unitPriceCents: z.number().int().min(0).max(100_000_000).optional(),
    reason: reason.optional(),
  })
  .refine((m) => !['loss', 'adjustment'].includes(m.type) || (m.reason?.length ?? 0) >= 3, {
    path: ['reason'],
    message: 'descreva o motivo',
  });

export const reversalDto = z.object({ reason: reason.min(3, 'descreva o motivo') });

export const movementFilter = z.object({
  type: z.enum(MOVEMENT_TYPES).optional(),
  productId: objectId.optional(),
  search: z.string().trim().max(80).optional(),
  from: isoDay.optional(),
  to: isoDay.optional(),
});

export const movementQuery = movementFilter.extend(pageQuery);

export const stockQuery = z.object({
  search: z.string().trim().max(80).optional(),
  typeId: objectId.optional(),
  onlyLow: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  ...pageQuery,
});

export type NewMovement = z.output<typeof movementDto>;
export type MovementFilter = z.output<typeof movementFilter>;
export type MovementQuery = z.output<typeof movementQuery>;
export type StockQuery = z.output<typeof stockQuery>;
