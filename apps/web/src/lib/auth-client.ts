import { twoFactorClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({ plugins: [twoFactorClient()] });

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'E-mail ou senha incorretos.',
  INVALID_PASSWORD: 'Senha incorreta.',
  INVALID_CODE: 'Código incorreto. Confira o aplicativo e tente de novo.',
  INVALID_BACKUP_CODE: 'Código de backup inválido ou já usado.',
  INVALID_TWO_FACTOR_COOKIE: 'A verificação expirou. Entre novamente.',
  INVALID_TOKEN: 'Link inválido ou expirado. Peça um novo.',
  PASSWORD_TOO_SHORT: 'A senha precisa de ao menos 10 caracteres.',
};

type AuthError = { code?: string; message?: string; status: number };

/** O cliente do Better Auth devolve o erro em vez de lançar; aqui ele vira exceção em português. */
export async function unwrap<T>(call: Promise<{ data: T; error: AuthError | null }>) {
  const { data, error } = await call;
  if (!error) return data as NonNullable<T>;
  if (error.status === 429) throw new Error('Muitas tentativas. Aguarde um minuto.');
  throw new Error(MESSAGES[error.code ?? ''] ?? error.message ?? 'Não foi possível concluir.');
}
