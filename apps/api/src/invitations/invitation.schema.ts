import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ROLES, type Role } from '../auth/permissions.js';
import type { InvitationStatus } from './invitation-token.js';

@Schema({ collection: 'invitations', timestamps: true, versionKey: false })
export class Invitation {
  @Prop({ type: String, required: true, index: true })
  email: string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, enum: ROLES, required: true })
  role: Role;

  @Prop({ type: String, required: true, unique: true })
  tokenHash: string;

  @Prop({ type: Date, required: true })
  expiresAt: Date;

  @Prop({ type: String, enum: ['pending', 'accepted', 'revoked'], default: 'pending' })
  status: InvitationStatus;

  @Prop({ type: String, required: true })
  invitedByName: string;

  createdAt: Date;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);
