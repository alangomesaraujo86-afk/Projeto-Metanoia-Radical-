import { AuditService } from '../audit/audit.service.js';
import { UserDirectory } from '../auth/user-directory.js';
import { env } from '../config/env.js';
import { createContext } from './context.js';

const { SEED_ADMIN_NAME: name, SEED_ADMIN_EMAIL: rawEmail, SEED_ADMIN_PASSWORD: password } = env;
if (!name || !rawEmail || !password || password.length < 10) {
  throw new Error('Defina SEED_ADMIN_NAME, SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD (10+ caracteres) no .env.');
}
const email = rawEmail.toLowerCase();

const app = await createContext();
try {
  const directory = app.get(UserDirectory);
  const existing = (await directory.list()).find((member) => member.email === email);
  if (existing) {
    // Recuperação de acesso: reativa, promove e obriga a ativar o MFA de novo.
    await directory.update(existing.id, { role: 'admin', active: true });
    await directory.resetMfa(existing.id);
  } else await directory.create({ name, email, password, role: 'admin' });

  const summary = existing ? `Restaurou o acesso de administrador de ${email}` : `Criou o primeiro administrador ${email}`;
  await app.get(AuditService).record({ action: 'user.seeded', summary });
  console.log(existing ? 'Acesso de administrador restaurado; o MFA será ativado de novo (a senha não mudou).' : 'Administrador criado.');
} finally {
  await app.close();
}
