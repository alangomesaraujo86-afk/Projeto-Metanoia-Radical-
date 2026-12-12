import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { APIError, createAuthMiddleware, getSessionFromCtx, isAPIError } from 'better-auth/api';
import { twoFactor } from 'better-auth/plugins';
import type { Connection } from 'mongoose';
import type { AuditService } from '../audit/audit.service.js';
import { env } from '../config/env.js';
import type { MailService } from '../mail/mail.service.js';
import { passwordResetEmail } from '../mail/templates.js';

export const APP_NAME = 'RDCL Inventário';
const MFA_VERIFY_PATHS = ['/two-factor/verify-totp', '/two-factor/verify-backup-code'];

interface RequestInfo {
  headers?: Headers;
}

const network = ({ headers }: RequestInfo) => ({
  ip: headers?.get('x-forwarded-for')?.split(',')[0]?.trim(),
  userAgent: headers?.get('user-agent') ?? undefined,
});

export function createAuth(connection: Connection, audit: AuditService, mail: MailService) {
  const database = mongodbAdapter(connection.db! as never, { client: connection.getClient() as never });
  return buildAuth(database, audit, mail);
}

/** Separado da conexão para o fluxo de autenticação poder ser testado em memória. */
export function buildAuth(database: BetterAuthOptions['database'], audit: AuditService, mail: MailService) {
  const attempt = { window: 60, max: 5 };

  return betterAuth({
    appName: APP_NAME,
    baseURL: env.WEB_URL,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.WEB_URL],
    database,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await mail.send(user.email, passwordResetEmail({ name: user.name, url }));
      },
      onPasswordReset: async ({ user }, request) => {
        await audit.recordSafely({
          action: 'auth.password_reset',
          summary: 'Senha redefinida pelo link de e-mail',
          actor: { id: user.id, name: user.name, email: user.email, ...network({ headers: request?.headers }) },
        });
      },
    },
    user: {
      additionalFields: {
        role: { type: 'string', required: false, defaultValue: 'viewer', input: false },
        active: { type: 'boolean', required: false, defaultValue: true, input: false },
      },
    },
    session: { expiresIn: 60 * 60 * 12, updateAge: 60 * 60 },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: 60,
      max: 120,
      customRules: {
        '/sign-in/email': attempt,
        '/two-factor/verify-totp': attempt,
        '/two-factor/verify-backup-code': attempt,
        '/request-password-reset': { window: 300, max: 3 },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session, context) => {
            const user = await context?.context.internalAdapter.findUserById(session.userId);
            if ((user as { active?: boolean } | null | undefined)?.active === false) {
              throw new APIError('FORBIDDEN', { message: 'Acesso desativado. Fale com um administrador.' });
            }
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/two-factor/disable') {
          throw new APIError('FORBIDDEN', { message: 'A verificação em duas etapas é obrigatória.' });
        }
        if (ctx.path === '/sign-out') {
          const current = await getSessionFromCtx(ctx);
          if (current) {
            await audit.recordSafely({ action: 'auth.logout', summary: 'Saiu do sistema', actor: { ...current.user, ...network(ctx) } });
          }
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        const failed = isAPIError(ctx.context.returned);
        const created = ctx.context.newSession?.user;
        const attempted = typeof ctx.body?.email === 'string' ? ctx.body.email.toLowerCase() : undefined;
        const log = (action: string, summary: string, user = created ?? ctx.context.session?.user) =>
          audit.recordSafely({ action, summary, actor: { id: user?.id, name: user?.name, email: user?.email ?? attempted, ...network(ctx) } });

        if (ctx.path === '/sign-in/email') {
          // Com MFA ativo o login só termina na verificação do código. Este hook roda
          // antes do plugin de duas etapas, por isso a decisão vem do cadastro do usuário.
          const needsCode = (created as { twoFactorEnabled?: boolean } | undefined)?.twoFactorEnabled;
          if (failed) await log('auth.login_failed', 'Tentativa de login recusada');
          else if (created && !needsCode) await log('auth.login', 'Entrou no sistema');
        } else if (MFA_VERIFY_PATHS.includes(ctx.path)) {
          // Quem já tinha cookie de sessão está ativando o MFA, não entrando.
          const enrolling = Boolean(ctx.getCookie(ctx.context.authCookies.sessionToken.name));
          if (failed) await log('auth.mfa_failed', 'Código de verificação recusado');
          else if (enrolling) await log('auth.mfa_enabled', 'Ativou a verificação em duas etapas');
          else await log('auth.login', ctx.path.endsWith('backup-code') ? 'Entrou com código de backup' : 'Entrou no sistema');
        } else if (ctx.path === '/change-password' && !failed) {
          await log('auth.password_changed', 'Alterou a própria senha');
        } else if (ctx.path === '/two-factor/generate-backup-codes' && !failed) {
          await log('auth.backup_codes', 'Gerou novos códigos de backup');
        }
      }),
    },
    plugins: [twoFactor({ issuer: APP_NAME })],
  });
}

export type Auth = ReturnType<typeof buildAuth>;
