import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Model } from 'mongoose';
import type { Change } from '../common/diff.js';
import { dateRange } from '../common/date-range.js';
import { escapeRegex } from '../common/schemas.js';
import { AuditLog } from './audit-log.schema.js';

export interface Actor {
  id: string;
  name: string;
  email: string;
  ip?: string;
  userAgent?: string;
}

export interface AuditEntry {
  action: string;
  summary: string;
  actor?: Partial<Actor>;
  entityType?: string;
  entityId?: string;
  changes?: Change[];
}

export interface AuditFilter {
  category?: string;
  search?: string;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
}

/** Trilha somente de inclusão: não existe método para alterar ou apagar. */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(@InjectModel(AuditLog.name) private readonly logs: Model<AuditLog>) {}

  async record({ actor, ...entry }: AuditEntry, session?: ClientSession): Promise<void> {
    await this.logs.create(
      [{ ...entry, actorId: actor?.id, actorName: actor?.name, actorEmail: actor?.email, ip: actor?.ip, userAgent: actor?.userAgent }],
      { session },
    );
  }

  /** Para eventos de autenticação: uma falha no log não pode derrubar o login. */
  async recordSafely(entry: AuditEntry): Promise<void> {
    await this.record(entry).catch((error: Error) => this.logger.error(`Falha ao auditar ${entry.action}: ${error.message}`));
  }

  async list({ category, search, from, to, page, pageSize }: AuditFilter) {
    const range = dateRange(from, to);
    const term = search ? new RegExp(escapeRegex(search), 'i') : undefined;
    const filter = {
      ...(category && { action: new RegExp(`^${escapeRegex(category)}\\.`) }),
      ...(range && { createdAt: range }),
      ...(term && { $or: [{ actorName: term }, { actorEmail: term }, { summary: term }] }),
    };
    const [items, total] = await Promise.all([
      this.logs.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
      this.logs.countDocuments(filter),
    ]);
    return { items, total, page, pageSize };
  }

  /** Linha do tempo de um registro, sem dados de rede. */
  timeline(entityId: string) {
    return this.logs.find({ entityId }).select('-ip -userAgent -actorEmail').sort({ createdAt: -1 }).limit(100).lean();
  }
}
