import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Change } from '../common/diff.js';

@Schema({ collection: 'audit_logs', timestamps: { createdAt: true, updatedAt: false }, versionKey: false })
export class AuditLog {
  @Prop({ type: String, required: true, index: true })
  action: string;

  @Prop({ type: String, index: true })
  actorId?: string;

  @Prop({ type: String })
  actorName?: string;

  @Prop({ type: String })
  actorEmail?: string;

  @Prop({ type: String })
  entityType?: string;

  @Prop({ type: String, index: true })
  entityId?: string;

  @Prop({ type: String, required: true })
  summary: string;

  @Prop({ type: [Object], default: [] })
  changes: Change[];

  @Prop({ type: String })
  ip?: string;

  @Prop({ type: String })
  userAgent?: string;

  createdAt: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ createdAt: -1 });
