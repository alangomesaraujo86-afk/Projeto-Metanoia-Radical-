import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const rootEnvFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
if (existsSync(rootEnvFile)) process.loadEnvFile(rootEnvFile);

const optionalText = z.string().trim().optional().transform((value) => value || undefined);

const schema = z.object({
  MONGODB_URI: z.string().min(1, 'defina a URL do MongoDB'),
  BETTER_AUTH_SECRET: z.string().min(32, 'use ao menos 32 caracteres (openssl rand -base64 32)'),
  WEB_URL: z.url().default('http://localhost:3000').transform((url) => url.replace(/\/$/, '')),
  API_PORT: z.coerce.number().int().positive().default(3333),
  RESEND_API_KEY: optionalText,
  MAIL_FROM: optionalText,
  SEED_ADMIN_NAME: optionalText,
  SEED_ADMIN_EMAIL: optionalText,
  SEED_ADMIN_PASSWORD: optionalText,
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Variáveis de ambiente inválidas (arquivo .env na raiz):\n${problems.join('\n')}`);
}

export const env = parsed.data;
