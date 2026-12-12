import { describe, expect, it } from 'vitest';
import { createInvitationToken, hashToken, invitationExpiry, invitationState } from './invitation-token.js';

const now = new Date('2026-12-05T12:00:00Z');

describe('convites', () => {
  it('gera token aleatório e guarda apenas o hash', () => {
    const a = createInvitationToken();
    const b = createInvitationToken();
    expect(a.token).not.toBe(b.token);
    expect(a.tokenHash).toBe(hashToken(a.token));
    expect(a.tokenHash).not.toContain(a.token);
  });
  it('expira em 72 horas', () => {
    expect(invitationExpiry(now).toISOString()).toBe('2026-12-08T12:00:00.000Z');
  });
  it('classifica a situação', () => {
    const future = new Date('2026-12-06T00:00:00Z');
    expect(invitationState({ status: 'pending', expiresAt: future }, now)).toBe('valid');
    expect(invitationState({ status: 'pending', expiresAt: now }, now)).toBe('expired');
    expect(invitationState({ status: 'revoked', expiresAt: future }, now)).toBe('revoked');
    expect(invitationState({ status: 'accepted', expiresAt: future }, now)).toBe('accepted');
  });
});
