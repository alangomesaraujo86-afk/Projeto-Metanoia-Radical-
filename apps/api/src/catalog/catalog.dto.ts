import { z } from 'zod';
import { MAX_QUANTITY } from '../inventory/stock-rules.js';
import { objectId, pageQuery } from '../common/schemas.js';

const label = z.string().trim().min(1).max(40);
const cents = z.number().int().min(0).max(100_000_000);
const quantity = z.number().int().min(0).max(MAX_QUANTITY);

export const productTypeDto = z.object({
  name: z.string().trim().min(2).max(40),
  sizes: z.array(label).min(1, 'informe ao menos um tamanho').max(30)
    .refine((sizes) => new Set(sizes).size === sizes.length, 'há tamanhos repetidos'),
});

export const newVariantDto = z.object({
  size: label,
  color: label,
  sku: z.string().trim().toUpperCase().max(40).optional(),
  minStock: quantity.default(0),
  initialQuantity: quantity.default(0),
});

const productFields = {
  name: z.string().trim().min(2).max(120),
  typeId: objectId,
  collectionName: z.string().trim().max(60),
  description: z.string().trim().max(1000),
  costPriceCents: cents,
  salePriceCents: cents.min(1, 'o preço de venda deve ser maior que zero'),
  promoPriceCents: cents.min(1).nullable(),
};

export const createProductDto = z.object({
  ...productFields,
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,24}$/, 'use letras, números e hífen (2 a 24)'),
  collectionName: productFields.collectionName.default(''),
  description: productFields.description.default(''),
  promoPriceCents: productFields.promoPriceCents.default(null),
  variants: z.array(newVariantDto).min(1, 'adicione ao menos uma variação').max(100),
});

export const updateProductDto = z.object({ ...productFields, status: z.enum(['active', 'archived']) }).omit({ typeId: true }).partial();

export const updateVariantDto = z.object({
  color: label,
  sku: z.string().trim().toUpperCase().min(2).max(40),
  minStock: quantity,
  active: z.boolean(),
}).partial();

export const productQuery = z.object({
  search: z.string().trim().max(80).optional(),
  typeId: objectId.optional(),
  status: z.enum(['active', 'archived']).default('active'),
  ...pageQuery,
});

export type CreateProduct = z.output<typeof createProductDto>;
export type UpdateProduct = z.output<typeof updateProductDto>;
export type NewVariant = z.output<typeof newVariantDto>;
export type UpdateVariant = z.output<typeof updateVariantDto>;
export type ProductQuery = z.output<typeof productQuery>;
