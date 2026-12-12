import type { Role } from '../auth/permissions.js';
import { DomainError } from '../common/domain-error.js';

export interface TeamChange {
  actorId: string;
  target: { id: string; role: Role; active: boolean };
  next: { role?: Role; active?: boolean };
  activeAdmins: number;
}

export function assertTeamChange({ actorId, target, next, activeAdmins }: TeamChange): void {
  if (actorId === target.id) {
    throw new DomainError('Você não pode alterar o próprio acesso. Peça a outro administrador.', 403);
  }
  const isActiveAdmin = target.role === 'admin' && target.active;
  const keepsAdmin = (next.role ?? target.role) === 'admin' && (next.active ?? target.active);
  if (isActiveAdmin && !keepsAdmin && activeAdmins <= 1) {
    throw new DomainError('Este é o último administrador ativo do sistema.', 409);
  }
}
