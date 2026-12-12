import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import type { Connection, Model, PipelineStage } from 'mongoose';
import { Types } from 'mongoose';
import { AuditService } from '../audit/audit.service.js';
import type { CurrentUser } from '../auth/decorators.js';
import { Variant } from '../catalog/variant.schema.js';
import { toCsv } from '../common/csv.js';
import { TIME_ZONE, dateRange } from '../common/date-range.js';
import { DomainError } from '../common/domain-error.js';
import { escapeRegex } from '../common/schemas.js';
import { inTransaction } from '../common/transaction.js';
import type { MovementFilter, MovementQuery, NewMovement, StockQuery } from './inventory.dto.js';
import { MOVEMENT_LABELS } from './movement-types.js';
import { Movement } from './movement.schema.js';
import { StockLedger } from './stock-ledger.js';

const EXPORT_LIMIT = 10_000;

@Injectable()
export class InventoryService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @InjectModel(Movement.name) private readonly movements: Model<Movement>,
    @InjectModel(Variant.name) private readonly variants: Model<Variant>,
    private readonly ledger: StockLedger,
    private readonly audit: AuditService,
  ) {}

  register(actor: CurrentUser, input: NewMovement) {
    return inTransaction(this.connection, (session) => this.ledger.post(session, actor, input));
  }

  reverse(actor: CurrentUser, id: string, reason: string) {
    return inTransaction(this.connection, (session) => this.ledger.reverse(session, actor, id, reason));
  }

  async list({ page, pageSize, ...filter }: MovementQuery) {
    const where = this.where(filter);
    const [items, total] = await Promise.all([
      this.movements.find(where).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
      this.movements.countDocuments(where),
    ]);
    return { items, total, page, pageSize };
  }

  async exportCsv(actor: CurrentUser, filter: MovementFilter) {
    const where = this.where(filter);
    const total = await this.movements.countDocuments(where);
    if (total > EXPORT_LIMIT) throw new DomainError(`São ${total} linhas. Reduza o período para exportar até ${EXPORT_LIMIT}.`);
    const items = await this.movements.find(where).sort({ createdAt: -1 }).lean();
    await this.audit.record({ action: 'export.movements', summary: `Exportou ${items.length} movimentações em CSV`, actor });

    const money = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');
    return toCsv(
      ['Data', 'Tipo', 'Produto', 'SKU', 'Cor', 'Tamanho', 'Quantidade', 'Saldo', 'Valor unitário', 'Total', 'Motivo', 'Responsável', 'Estornada'],
      items.map((m) => [
        m.createdAt.toLocaleString('pt-BR', { timeZone: TIME_ZONE }),
        MOVEMENT_LABELS[m.type], m.productName, m.sku, m.color, m.size, m.delta, m.balanceAfter,
        money(m.unitPriceCents), money(m.totalCents), m.reason, m.authorName, m.reversedBy ? 'Sim' : 'Não',
      ]),
    );
  }

  async stock({ search, typeId, onlyLow, page, pageSize }: StockQuery) {
    const term = search ? new RegExp(escapeRegex(search), 'i') : undefined;
    const pipeline: PipelineStage[] = [
      { $match: { active: true, ...(onlyLow && { $expr: { $lte: ['$quantity', '$minStock'] } }) } },
      { $lookup: { from: 'products', localField: 'productId', foreignField: '_id', as: 'product' } },
      { $unwind: '$product' },
      {
        $match: {
          'product.status': 'active',
          ...(typeId && { 'product.typeId': new Types.ObjectId(typeId) }),
          ...(term && { $or: [{ 'product.name': term }, { sku: term }, { color: term }] }),
        },
      },
      { $sort: { 'product.name': 1, color: 1, _id: 1 } },
      {
        $facet: {
          items: [
            { $skip: (page - 1) * pageSize },
            { $limit: pageSize },
            {
              $project: {
                productId: 1, size: 1, color: 1, sku: 1, quantity: 1, minStock: 1,
                productName: '$product.name',
                salePriceCents: '$product.salePriceCents',
                promoPriceCents: '$product.promoPriceCents',
              },
            },
          ],
          total: [{ $count: 'count' }],
        },
      },
    ];
    const [result] = await this.variants.aggregate(pipeline);
    return { items: result.items, total: result.total[0]?.count ?? 0, page, pageSize };
  }

  private where({ type, productId, search, from, to }: MovementFilter) {
    const range = dateRange(from, to);
    const term = search ? new RegExp(escapeRegex(search), 'i') : undefined;
    return {
      ...(type && { type }),
      ...(productId && { productId }),
      ...(range && { createdAt: range }),
      ...(term && { $or: [{ productName: term }, { sku: term }, { authorName: term }, { reason: term }] }),
    };
  }
}
