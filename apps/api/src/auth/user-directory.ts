import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '../common/domain-error.js';
import type { Auth } from './auth.factory.js';
import { AUTH } from './auth.token.js';
import type { Role } from './permissions.js';

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  twoFactorEnabled: boolean;
  createdAt: Date;
}

type StoredUser = Omit<Member, 'active'> & { active?: boolean };

const toMember = ({ id, name, email, role, active, twoFactorEnabled, createdAt }: StoredUser): Member => ({
  id,
  name,
  email,
  role,
  active: active !== false,
  twoFactorEnabled: Boolean(twoFactorEnabled),
  createdAt,
});

/** Única porta de acesso aos usuários guardados pelo Better Auth. */
@Injectable()
export class UserDirectory {
  constructor(@Inject(AUTH) private readonly auth: Auth) {}

  async list(): Promise<Member[]> {
    const { adapter } = await this.auth.$context;
    const users = await adapter.findMany<StoredUser>({ model: 'user', limit: 500, sortBy: { field: 'name', direction: 'asc' } });
    return users.map(toMember);
  }

  async findById(id: string): Promise<Member> {
    const { internalAdapter } = await this.auth.$context;
    const user = await internalAdapter.findUserById(id);
    if (!user) throw new DomainError('Usuário não encontrado.', 404);
    return toMember(user as unknown as StoredUser);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const { internalAdapter } = await this.auth.$context;
    return Boolean(await internalAdapter.findUserByEmail(email));
  }

  async create(input: { name: string; email: string; password: string; role: Role }): Promise<Member> {
    const { internalAdapter, password } = await this.auth.$context;
    const hash = await password.hash(input.password);
    const user = await internalAdapter.createUser(
      { name: input.name, email: input.email, emailVerified: true, role: input.role, active: true },
      { method: 'admin' },
    );
    await internalAdapter.linkAccount({ userId: user.id, providerId: 'credential', accountId: user.id, password: hash });
    return toMember(user as unknown as StoredUser);
  }

  async update(id: string, data: { role?: Role; active?: boolean }): Promise<void> {
    const { internalAdapter } = await this.auth.$context;
    await internalAdapter.updateUser(id, data);
    if (data.active === false) await internalAdapter.deleteUserSessions(id);
  }

  /** Para quem perdeu o aparelho: apaga o segredo e exige nova ativação. */
  async resetMfa(id: string): Promise<void> {
    const { adapter, internalAdapter } = await this.auth.$context;
    await adapter.deleteMany({ model: 'twoFactor', where: [{ field: 'userId', value: id }] });
    await internalAdapter.updateUser(id, { twoFactorEnabled: false });
    await internalAdapter.deleteUserSessions(id);
  }

  async countActiveAdmins(): Promise<number> {
    const members = await this.list();
    return members.filter((member) => member.role === 'admin' && member.active).length;
  }
}
