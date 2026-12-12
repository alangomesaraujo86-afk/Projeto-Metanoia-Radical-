import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Connection, HydratedDocument, Model } from 'mongoose';
import { AuditService } from '../audit/audit.service.js';
import type { CurrentUser } from '../auth/decorators.js';
import { diffFields } from '../common/diff.js';
import { DomainError } from '../common/domain-error.js';
import { escapeRegex } from '../common/schemas.js';
import { inTransaction } from '../common/transaction.js';
import { StockLedger } from '../inventory/stock-ledger.js';
import type { CreateProduct, NewVariant, ProductQuery, UpdateProduct, UpdateVariant } from './catalog.dto.js';
import { ProductType } from './product-type.schema.js';
import { Product } from './product.schema.js';
import { buildSku } from './sku.js';
import { Variant } from './variant.schema.js';

const PRODUCT_FIELDS = ['name', 'collectionName', 'description', 'costPriceCents', 'salePriceCents', 'promoPriceCents', 'status'];

function assertPrices(product: { salePriceCents: number; promoPriceCents: number | null }) {
  if (product.promoPriceCents !== null && product.promoPriceCents >= product.salePriceCents) {
    throw new DomainError('O preço promocional precisa ser menor que o preço de venda.');
  }
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @InjectModel(Product.name) private readonly products: Model<Product>,
    @InjectModel(Variant.name) private readonly variants: Model<Variant>,
    @InjectModel(ProductType.name) private readonly types: Model<ProductType>,
    private readonly ledger: StockLedger,
    private readonly audit: AuditService,
  ) {}

  async list({ search, typeId, status, page, pageSize }: ProductQuery) {
    const term = search ? new RegExp(escapeRegex(search), 'i') : undefined;
    const filter = {
      status,
      ...(typeId && { typeId }),
      ...(term && { $or: [{ name: term }, { code: term }, { collectionName: term }] }),
    };
    const [items, total] = await Promise.all([
      this.products.find(filter).sort({ name: 1 }).skip((page - 1) * pageSize).limit(pageSize)
        .populate<{ typeId: ProductType & { _id: unknown } }>('typeId', 'name').lean(),
      this.products.countDocuments(filter),
    ]);
    const variants = await this.variants.find({ productId: { $in: items.map((item) => item._id) }, active: true }).lean();

    return {
      total,
      page,
      pageSize,
      items: items.map(({ typeId: type, ...product }) => {
        const own = variants.filter((variant) => String(variant.productId) === String(product._id));
        return {
          ...product,
          typeName: type?.name ?? '—',
          quantity: own.reduce((sum, variant) => sum + variant.quantity, 0),
          variantCount: own.length,
          lowStockCount: own.filter((variant) => variant.quantity <= variant.minStock).length,
        };
      }),
    };
  }

  async detail(id: string) {
    const product = await this.products.findById(id).lean();
    if (!product) throw new DomainError('Produto não encontrado.', 404);
    const [type, variants] = await Promise.all([
      this.types.findById(product.typeId).lean(),
      this.variants.find({ productId: product._id }).lean(),
    ]);
    const order = new Map(type?.sizes.map((size, index) => [size, index]));
    variants.sort((a, b) => a.color.localeCompare(b.color) || (order.get(a.size) ?? 99) - (order.get(b.size) ?? 99));
    return { ...product, type, variants };
  }

  async create(actor: CurrentUser, { variants, ...input }: CreateProduct) {
    assertPrices(input);
    const type = await this.requireType(input.typeId);
    variants.forEach((variant) => this.assertSize(type, variant.size));

    return inTransaction(this.connection, async (session) => {
      const [product] = await this.products.create([input], { session });
      await this.audit.record(
        { action: 'product.created', summary: `Cadastrou ${product.name} (${product.code})`, actor, entityType: 'product', entityId: product.id },
        session,
      );
      for (const variant of variants) await this.insertVariant(session, actor, product, variant);
      return { id: product.id as string };
    });
  }

  async update(actor: CurrentUser, id: string, input: UpdateProduct) {
    const product = await this.requireProduct(id);
    const before = product.toObject();
    product.set(input);
    assertPrices(product);
    await product.validate();
    const changes = diffFields(before, product.toObject(), PRODUCT_FIELDS);
    if (!changes.length) return { id };

    await inTransaction(this.connection, async (session) => {
      // updateOne em vez de save(): a transação pode ser repetida pelo driver.
      await this.products.updateOne({ _id: product._id }, input, { session, runValidators: true });
      const action = before.status !== product.status ? `product.${product.status === 'archived' ? 'archived' : 'restored'}` : 'product.updated';
      const verb = action === 'product.archived' ? 'Arquivou' : action === 'product.restored' ? 'Reativou' : 'Editou';
      await this.audit.record({ action, summary: `${verb} ${product.name}`, actor, entityType: 'product', entityId: id, changes }, session);
    });
    return { id };
  }

  async addVariant(actor: CurrentUser, productId: string, input: NewVariant) {
    const product = await this.requireProduct(productId);
    this.assertSize(await this.requireType(String(product.typeId)), input.size);
    await inTransaction(this.connection, (session) => this.insertVariant(session, actor, product, input));
  }

  async updateVariant(actor: CurrentUser, variantId: string, input: UpdateVariant) {
    const variant = await this.variants.findById(variantId);
    if (!variant) throw new DomainError('Variação não encontrada.', 404);
    const before = variant.toObject();
    if (input.active === false && variant.quantity > 0) {
      throw new DomainError('Zere o estoque antes de desativar a variação.', 409);
    }
    variant.set(input);
    const changes = diffFields(before, variant.toObject(), ['color', 'sku', 'minStock', 'active']);
    if (!changes.length) return;

    const product = await this.requireProduct(String(variant.productId));
    await inTransaction(this.connection, async (session) => {
      // O filtro por quantidade impede desativar enquanto outra pessoa dá entrada.
      const result = await this.variants.updateOne(
        { _id: variant._id, ...(input.active === false && { quantity: 0 }) },
        input,
        { session, runValidators: true },
      );
      if (!result.matchedCount) throw new DomainError('O estoque mudou agora há pouco. Atualize a página.', 409);
      await this.audit.record(
        { action: 'product.variant_updated', summary: `Editou a variação ${variant.sku} de ${product.name}`, actor, entityType: 'product', entityId: product.id, changes },
        session,
      );
    });
  }

  private async insertVariant(session: ClientSession, actor: CurrentUser, product: HydratedDocument<Product>, { initialQuantity, sku, ...input }: NewVariant) {
    const [variant] = await this.variants.create(
      [{ ...input, sku: sku || buildSku(product.code, input.color, input.size), productId: product._id }],
      { session },
    );
    await this.audit.record(
      { action: 'product.variant_created', summary: `Adicionou a variação ${variant.sku} a ${product.name}`, actor, entityType: 'product', entityId: product.id },
      session,
    );
    if (initialQuantity > 0) {
      await this.ledger.post(session, actor, { variantId: variant.id, type: 'entry', quantity: initialQuantity, reason: 'Estoque inicial' });
    }
  }

  private async requireProduct(id: string) {
    const product = await this.products.findById(id);
    if (!product) throw new DomainError('Produto não encontrado.', 404);
    return product;
  }

  private async requireType(id: string) {
    const type = await this.types.findById(id).lean();
    if (!type) throw new DomainError('Tipo de produto não encontrado.', 404);
    return type;
  }

  private assertSize(type: ProductType, size: string) {
    if (!type.sizes.includes(size)) throw new DomainError(`O tamanho "${size}" não existe na grade de ${type.name}.`);
  }
}
