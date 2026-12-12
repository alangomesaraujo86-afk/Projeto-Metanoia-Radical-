import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { describe, expect, it, vi } from 'vitest';

Object.assign(process.env, {
  MONGODB_URI: 'mongodb://nao-usado',
  BETTER_AUTH_SECRET: 'segredo-apenas-para-testes-com-32-caracteres',
});

const { buildAuth } = await import('./auth.factory.js');

/**
 * A aplicação não cria índices nas coleções de autenticação: quem cria é o adaptador.
 * Criar o mesmo índice com outro nome derruba a API (IndexOptionsConflict).
 */
describe('índices de autenticação', () => {
  it('são criados pelo adaptador do Better Auth', async () => {
    const created: string[] = [];
    const db = {
      collection: (collection: string) => ({
        createIndex: async (key: object, options: { unique?: boolean }) => {
          created.push(`${collection}.${Object.keys(key).join('+')}${options.unique ? ' único' : ''}`);
        },
      }),
    };
    await buildAuth(mongodbAdapter(db as never), {} as never, {} as never).$context;

    await vi.waitFor(() =>
      expect(created).toEqual(
        expect.arrayContaining(['user.email único', 'session.token único', 'session.userId', 'account.userId', 'twoFactor.userId']),
      ),
    );
  });
});
