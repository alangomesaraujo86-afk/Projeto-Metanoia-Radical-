import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Types, type ClientSession, type Model } from 'mongoose';
import { AuditService } from '../audit/audit.service.js';
import type { CurrentUser } from '../auth/decorators.js';
import { Product } from '../catalog/product.schema.js';
import { Variant } from '../catalog/variant.schema.js';
import { DomainError } from '../common/domain-error.js';
import type { NewMovement } from './inventory.dto.js';
import { MOVEMENT_LABELS, type MovementType } from './movement-types.js';
import { Movement } from './movement.schema.js';
import { assertEnoughStock, assertReversible, resolveDelta } from './stock-rules.js';

interface Entry {
  variantId: string;
  type: MovementType;
  delta: (current: number) => number;
  unitPriceCents: (product: Product) => number;
  reason: string;
  reversalOf?: Types.ObjectId;
  id?: Types.ObjectId;
}

/** Único ponto do sistema que altera quantidade em estoque. Exige uma transação aberta. */
@Injectable()
export class StockLedger {
  constructor(
    @InjectModel(Movement.name) private readonly movements: Model<Movement>,
    @InjectModel(Variant.name) private readonly variants: Model<Variant>,
    @InjectModel(Product.name) private readonly products: Model<Product>,
    private readonly audit: AuditService,
  ) {}

  post(session: ClientSession, actor: CurrentUser, input: NewMovement) {
    return this.write(session, actor, {
      variantId: input.variantId,
      type: input.type,
      reason: input.reason ?? '',
      delta: (current) => resolveDelta(input.type, input.quantity, current),
      unitPriceCents: (product) => {
        if (input.type === 'sale') return input.unitPriceCents ?? product.promoPriceCents ?? product.salePriceCents;
        return input.type === 'return' ? (input.unitPriceCents ?? 0) : 0;
      },
    });
  }

  async reverse(session: ClientSession, actor: CurrentUser, movementId: string, reason: string) {
    const original = await this.movements.findById(movementId).session(session);
    if (!original) throw new DomainError('Movimentação não encontrada.', 404);
    assertReversible(original);

    const reversalId = new Types.ObjectId();
    const claimed = await this.movements.updateOne({ _id: original._id, reversedBy: null }, { reversedBy: reversalId }, { session });
    if (!claimed.modifiedCount) throw new DomainError('Essa movimentação já foi estornada.', 409);

    return this.write(session, actor, {
      id: reversalId,
      reversalOf: original._id,
      variantId: String(original.variantId),
      type: 'reversal',
      reason,
      delta: (current) => {
        assertEnoughStock(current, -original.delta);
        return -original.delta;
      },
      unitPriceCents: () => original.unitPriceCents,
    });
  }

  private async write(session: ClientSession, actor: CurrentUser, entry: Entry) {
    const variant = await this.variants.findById(entry.variantId).session(session);
    if (!variant) throw new DomainError('Variação não encontrada.', 404);
    const product = await this.products.findById(variant.productId).session(session);
    if (!product) throw new DomainError('Produto não encontrado.', 404);
    if (entry.type !== 'reversal' && (product.status === 'archived' || !variant.active)) {
      throw new DomainError('Produto arquivado ou variação desativada não recebem movimentações.', 409);
    }

    const before = variant.quantity;
    const delta = entry.delta(before);
    // Só grava se o saldo ainda for o que foi lido; protege contra lançamentos simultâneos.
    const updated = await this.variants.updateOne({ _id: variant._id, quantity: before }, { $inc: { quantity: delta } }, { session });
    if (!updated.modifiedCount) throw new DomainError('O estoque mudou agora há pouco. Tente novamente.', 409);

    const unitPriceCents = entry.unitPriceCents(product);
    const [movement] = await this.movements.create(
      [{
        _id: entry.id,
        productId: product._id,
        variantId: variant._id,
        productName: product.name,
        sku: variant.sku,
        size: variant.size,
        color: variant.color,
        type: entry.type,
        delta,
        balanceBefore: before,
        balanceAfter: before + delta,
        unitPriceCents,
        unitCostCents: product.costPriceCents,
        totalCents: unitPriceCents * Math.abs(delta),
        reason: entry.reason,
        authorId: actor.id,
        authorName: actor.name,
        reversalOf: entry.reversalOf ?? null,
      }],
      { session },
    );

    await this.audit.record(
      {
        action: `stock.${entry.type}`,
        summary: `${MOVEMENT_LABELS[entry.type]} de ${Math.abs(delta)} un. em ${product.name} (${variant.color}, ${variant.size})`,
        actor,
        entityType: 'product',
        entityId: product.id,
        changes: [{ field: 'quantity', before, after: before + delta }],
      },
      session,
    );
    return { id: movement.id as string, balance: before + delta };
  }
}
