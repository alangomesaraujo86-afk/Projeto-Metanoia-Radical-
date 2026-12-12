import { Injectable, type OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { AuditService } from '../audit/audit.service.js';
import type { CurrentUser } from '../auth/decorators.js';
import { diffFields } from '../common/diff.js';
import { DomainError } from '../common/domain-error.js';
import { DEFAULT_PRODUCT_TYPES } from './default-types.js';
import { ProductType } from './product-type.schema.js';

@Injectable()
export class ProductTypesService implements OnModuleInit {
  constructor(
    @InjectModel(ProductType.name) private readonly types: Model<ProductType>,
    private readonly audit: AuditService,
  ) {}

  async onModuleInit() {
    if ((await this.types.estimatedDocumentCount()) === 0) await this.types.insertMany(DEFAULT_PRODUCT_TYPES);
  }

  list() {
    return this.types.find().sort({ name: 1 }).lean();
  }

  async create(actor: CurrentUser, input: { name: string; sizes: string[] }) {
    const type = await this.types.create(input);
    await this.audit.record({ action: 'product.type_created', summary: `Criou o tipo ${type.name}`, actor, entityType: 'productType', entityId: type.id });
    return type;
  }

  async update(actor: CurrentUser, id: string, input: { name: string; sizes: string[] }) {
    const type = await this.types.findById(id);
    if (!type) throw new DomainError('Tipo de produto não encontrado.', 404);
    const changes = diffFields(type.toObject(), input, ['name', 'sizes']);
    type.set(input);
    await type.save();
    if (changes.length) {
      await this.audit.record({ action: 'product.type_updated', summary: `Editou o tipo ${type.name}`, actor, entityType: 'productType', entityId: id, changes });
    }
    return type;
  }
}
