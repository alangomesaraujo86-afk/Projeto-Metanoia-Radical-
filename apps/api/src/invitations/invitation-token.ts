import { createHash, randomBytes } from 'node:crypto';

export const INVITATION_TTL_HOURS = 72;

export type InvitationStatus = 'pending' | 'accepted' | 'revoked';
export type InvitationState = 'valid' | 'expired' | 'accepted' | 'revoked';

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createInvitationToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, tokenHash: hashToken(token) };
}

export function invitationExpiry(from = new Date()): Date {
  return new Date(from.getTime() + INVITATION_TTL_HOURS * 3_600_000);
}

export function invitationState(
  invitation: { status: InvitationStatus; expiresAt: Date },
  now = new Date(),
): InvitationState {
  if (invitation.status !== 'pending') return invitation.status;
  return invitation.expiresAt > now ? 'valid' : 'expired';
}
