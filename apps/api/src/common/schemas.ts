import { z } from 'zod';

z.config(z.locales.pt());

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'identificador inválido');
export const email = z.string().trim().toLowerCase().pipe(z.email('e-mail inválido'));
export const isoDay = z.iso.date('data inválida');
export const password = z.string().min(10, 'a senha precisa de ao menos 10 caracteres').max(128);

export const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
};

export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
