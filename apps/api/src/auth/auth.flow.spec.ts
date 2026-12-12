import { memoryAdapter } from 'better-auth/adapters/memory';
import { beforeAll, describe, expect, it } from 'vitest';

Object.assign(process.env, {
  MONGODB_URI: 'mongodb://nao-usado',
  BETTER_AUTH_SECRET: 'segredo-apenas-para-testes-com-32-caracteres',
  WEB_URL: 'http://localhost:3000',
});

const { buildAuth } = await import('./auth.factory.js');

const logged: string[] = [];
const audit = { recordSafely: async ({ action }: { action: string }) => void logged.push(action) };
const store = { user: [], session: [], account: [], verification: [], twoFactor: [], rateLimit: [] };
const auth = buildAuth(memoryAdapter(store), audit as never, {} as never);

const EMAIL = 'ana@example.test';
const PASSWORD = 'senha-de-teste-123';
const cookies = new Map<string, string>();

async function call(path: string, body: object) {
  const response = await auth.handler(
    new Request(`http://localhost:3000/api/auth${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:3000',
        cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; '),
      },
      body: JSON.stringify(body),
    }),
  );
  for (const header of response.headers.getSetCookie()) {
    const [pair] = header.split(';');
    const [name, ...rest] = pair!.split('=');
    if (rest.join('=') && !/max-age=0/i.test(header)) cookies.set(name!, rest.join('='));
    else cookies.delete(name!);
  }
  return { status: response.status, data: (await response.json().catch(() => null)) as any };
}

function fromBase32(text: string): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits = [...text].map((char) => alphabet.indexOf(char).toString(2).padStart(5, '0')).join('');
  return String.fromCharCode(...(bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
}

let userId: string;
let secret: string;
const code = async () => (await auth.api.generateTOTP({ body: { secret } })).code;

beforeAll(async () => {
  const { internalAdapter, password } = await auth.$context;
  const user = await internalAdapter.createUser({ name: 'Ana', email: EMAIL, emailVerified: true, role: 'stock', active: true }, { method: 'admin' });
  userId = user.id;
  await internalAdapter.linkAccount({ userId, providerId: 'credential', accountId: userId, password: await password.hash(PASSWORD) });
});

describe('autenticação', () => {
  it('não permite cadastro público', async () => {
    const result = await call('/sign-up/email', { email: 'x@example.test', password: PASSWORD, name: 'X' });
    expect(result.status).toBeGreaterThanOrEqual(400);
    expect(store.user).toHaveLength(1);
  });

  it('registra senha errada', async () => {
    expect((await call('/sign-in/email', { email: EMAIL, password: 'errada-errada' })).status).toBe(401);
    expect(logged).toEqual(['auth.login_failed']);
  });

  it('ativa o MFA', async () => {
    logged.length = 0;
    await call('/sign-in/email', { email: EMAIL, password: PASSWORD });
    const enrollment = await call('/two-factor/enable', { password: PASSWORD });
    secret = fromBase32(new URL(enrollment.data.totpURI).searchParams.get('secret')!);
    expect((await call('/two-factor/verify-totp', { code: await code() })).status).toBe(200);
    expect(logged).toEqual(['auth.login', 'auth.mfa_enabled']);
  });

  it('não deixa desligar o MFA', async () => {
    expect((await call('/two-factor/disable', { password: PASSWORD })).status).toBe(403);
  });

  it('só registra o login depois do segundo fator', async () => {
    await call('/sign-out', {});
    cookies.clear();
    logged.length = 0;
    const first = await call('/sign-in/email', { email: EMAIL, password: PASSWORD });
    expect(first.data.twoFactorRedirect).toBe(true);
    expect(logged).toEqual([]);
    expect((await call('/two-factor/verify-totp', { code: await code() })).status).toBe(200);
    expect(logged).toEqual(['auth.login']);
  });

  it('bloqueia usuário desativado', async () => {
    const { internalAdapter } = await auth.$context;
    await internalAdapter.updateUser(userId, { active: false, twoFactorEnabled: false });
    cookies.clear();
    expect((await call('/sign-in/email', { email: EMAIL, password: PASSWORD })).status).toBe(403);
  });
});
