import { describe, expect, it } from 'vitest';
import { assertTeamChange } from './team-rules.js';

const admin = { id: 'b', role: 'admin' as const, active: true };

describe('assertTeamChange', () => {
  it('recusa alterar o próprio acesso', () => {
    expect(() => assertTeamChange({ actorId: 'b', target: admin, next: { active: false }, activeAdmins: 3 })).toThrow(/próprio/);
  });
  it('recusa rebaixar o último administrador ativo', () => {
    expect(() => assertTeamChange({ actorId: 'a', target: admin, next: { role: 'viewer' }, activeAdmins: 1 })).toThrow(/último/);
  });
  it('recusa desativar o último administrador ativo', () => {
    expect(() => assertTeamChange({ actorId: 'a', target: admin, next: { active: false }, activeAdmins: 1 })).toThrow(/último/);
  });
  it('permite rebaixar quando há outro administrador', () => {
    expect(() => assertTeamChange({ actorId: 'a', target: admin, next: { role: 'stock' }, activeAdmins: 2 })).not.toThrow();
  });
});
