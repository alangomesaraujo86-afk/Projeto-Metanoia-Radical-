import { Injectable } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import type { CurrentUser } from '../auth/decorators.js';
import { ROLE_LABELS, type Role } from '../auth/permissions.js';
import { UserDirectory } from '../auth/user-directory.js';
import { diffFields } from '../common/diff.js';
import { DomainError } from '../common/domain-error.js';
import { assertTeamChange } from './team-rules.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly directory: UserDirectory,
    private readonly audit: AuditService,
  ) {}

  list() {
    return this.directory.list();
  }

  async update(actor: CurrentUser, id: string, next: { role?: Role; active?: boolean }) {
    const target = await this.directory.findById(id);
    assertTeamChange({ actorId: actor.id, target, next, activeAdmins: await this.directory.countActiveAdmins() });

    const changes = diffFields(target, { ...target, ...next }, ['role', 'active']);
    if (!changes.length) return target;

    await this.directory.update(id, next);
    const parts = [
      next.role && next.role !== target.role ? `perfil para ${ROLE_LABELS[next.role]}` : undefined,
      next.active !== undefined && next.active !== target.active ? (next.active ? 'acesso reativado' : 'acesso desativado') : undefined,
    ].filter(Boolean);
    await this.audit.record({ action: 'user.updated', summary: `${target.name}: ${parts.join(', ')}`, actor, entityType: 'user', entityId: id, changes });
    return { ...target, ...next };
  }

  async resetMfa(actor: CurrentUser, id: string) {
    if (actor.id === id) throw new DomainError('Peça a outro administrador para redefinir a sua verificação.', 403);
    const target = await this.directory.findById(id);
    await this.directory.resetMfa(id);
    await this.audit.record({ action: 'user.mfa_reset', summary: `Redefiniu a verificação em duas etapas de ${target.name}`, actor, entityType: 'user', entityId: id });
  }
}
