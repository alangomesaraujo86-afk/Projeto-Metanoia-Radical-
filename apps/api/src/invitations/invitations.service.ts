import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { HydratedDocument, Model } from 'mongoose';
import { AuditService, type Actor } from '../audit/audit.service.js';
import type { CurrentUser } from '../auth/decorators.js';
import { ROLE_LABELS, type Role } from '../auth/permissions.js';
import { UserDirectory } from '../auth/user-directory.js';
import { DomainError } from '../common/domain-error.js';
import { env } from '../config/env.js';
import { MailService } from '../mail/mail.service.js';
import { invitationEmail } from '../mail/templates.js';
import { INVITATION_TTL_HOURS, createInvitationToken, hashToken, invitationExpiry, invitationState } from './invitation-token.js';
import { Invitation } from './invitation.schema.js';

const INVALID = 'Convite inválido ou expirado. Peça um novo a um administrador.';

@Injectable()
export class InvitationsService {
  constructor(
    @InjectModel(Invitation.name) private readonly invitations: Model<Invitation>,
    private readonly directory: UserDirectory,
    private readonly mail: MailService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const items = await this.invitations.find({ status: 'pending' }).select('-tokenHash').sort({ createdAt: -1 }).lean();
    return items.map((item) => ({ ...item, state: invitationState(item) }));
  }

  async create(actor: CurrentUser, input: { name: string; email: string; role: Role }) {
    if (await this.directory.existsByEmail(input.email)) {
      throw new DomainError('Já existe um usuário com esse e-mail.', 409);
    }
    await this.invitations.updateMany({ email: input.email, status: 'pending' }, { status: 'revoked' });
    const { token, tokenHash } = createInvitationToken();
    const invitation = await this.invitations.create({ ...input, tokenHash, expiresAt: invitationExpiry(), invitedByName: actor.name });
    await this.record(actor, invitation, 'invitation.created', `Convidou ${input.name} (${input.email}) como ${ROLE_LABELS[input.role]}`);
    return this.deliver(invitation, token);
  }

  async resend(actor: CurrentUser, id: string) {
    const { token, tokenHash } = createInvitationToken();
    const invitation = await this.invitations.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { tokenHash, expiresAt: invitationExpiry() },
      { returnDocument: 'after' },
    );
    if (!invitation) throw new DomainError('Convite não está mais pendente.', 404);
    await this.record(actor, invitation, 'invitation.resent', `Reenviou o convite de ${invitation.email}`);
    return this.deliver(invitation, token);
  }

  async revoke(actor: CurrentUser, id: string) {
    const invitation = await this.invitations.findOneAndUpdate({ _id: id, status: 'pending' }, { status: 'revoked' });
    if (!invitation) throw new DomainError('Convite não está mais pendente.', 404);
    await this.record(actor, invitation, 'invitation.revoked', `Revogou o convite de ${invitation.email}`);
  }

  async lookup(token: string) {
    const invitation = await this.invitations.findOne({ tokenHash: hashToken(token) }).lean();
    if (!invitation || invitationState(invitation) !== 'valid') throw new DomainError(INVALID, 404);
    const { name, email, role } = invitation;
    return { name, email, role };
  }

  async accept(token: string, password: string, network: Pick<Actor, 'ip' | 'userAgent'>) {
    // A troca de situação é atômica: duas submissões não criam duas contas.
    const invitation = await this.invitations.findOneAndUpdate(
      { tokenHash: hashToken(token), status: 'pending', expiresAt: { $gt: new Date() } },
      { status: 'accepted' },
    );
    if (!invitation) throw new DomainError(INVALID, 404);

    const { name, email, role } = invitation;
    try {
      if (await this.directory.existsByEmail(email)) throw new DomainError('Já existe um usuário com esse e-mail.', 409);
      const user = await this.directory.create({ name, email, role, password });
      await this.record({ ...user, ...network }, invitation, 'invitation.accepted', `${name} aceitou o convite`);
      return { email };
    } catch (error) {
      await this.invitations.updateOne({ _id: invitation._id }, { status: 'pending' });
      throw error;
    }
  }

  private async deliver(invitation: HydratedDocument<Invitation>, token: string) {
    const url = `${env.WEB_URL}/convite/${token}`;
    const { sent } = await this.mail.send(
      invitation.email,
      invitationEmail({ name: invitation.name, invitedBy: invitation.invitedByName, role: ROLE_LABELS[invitation.role], url, hours: INVITATION_TTL_HOURS }),
    );
    return { id: invitation.id as string, sent, url };
  }

  private record(actor: Partial<Actor>, invitation: HydratedDocument<Invitation>, action: string, summary: string) {
    return this.audit.record({ action, summary, actor, entityType: 'invitation', entityId: invitation.id });
  }
}
