import { Body, Controller, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { RequirePermission, User, type CurrentUser } from '../auth/decorators.js';
import { objectId } from '../common/schemas.js';
import { ZodPipe } from '../common/zod.pipe.js';
import * as dto from './catalog.dto.js';
import { ProductTypesService } from './product-types.service.js';
import { ProductsService } from './products.service.js';

const id = new ZodPipe(objectId);

@Controller('product-types')
export class ProductTypesController {
  constructor(private readonly types: ProductTypesService) {}

  @Get()
  list() {
    return this.types.list();
  }

  @Post()
  @RequirePermission('catalog:write')
  create(@User() actor: CurrentUser, @Body(new ZodPipe(dto.productTypeDto)) body: { name: string; sizes: string[] }) {
    return this.types.create(actor, body);
  }

  @Put(':id')
  @RequirePermission('catalog:write')
  update(@User() actor: CurrentUser, @Param('id', id) typeId: string, @Body(new ZodPipe(dto.productTypeDto)) body: { name: string; sizes: string[] }) {
    return this.types.update(actor, typeId, body);
  }
}

@Controller('products')
export class ProductsController {
  constructor(
    private readonly products: ProductsService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  list(@Query(new ZodPipe(dto.productQuery)) query: dto.ProductQuery) {
    return this.products.list(query);
  }

  @Get(':id')
  detail(@Param('id', id) productId: string) {
    return this.products.detail(productId);
  }

  @Get(':id/history')
  history(@Param('id', id) productId: string) {
    return this.audit.timeline(productId);
  }

  @Post()
  @RequirePermission('catalog:write')
  create(@User() actor: CurrentUser, @Body(new ZodPipe(dto.createProductDto)) body: dto.CreateProduct) {
    return this.products.create(actor, body);
  }

  @Patch(':id')
  @RequirePermission('catalog:write')
  update(@User() actor: CurrentUser, @Param('id', id) productId: string, @Body(new ZodPipe(dto.updateProductDto)) body: dto.UpdateProduct) {
    return this.products.update(actor, productId, body);
  }

  @Post(':id/variants')
  @HttpCode(204)
  @RequirePermission('catalog:write')
  addVariant(@User() actor: CurrentUser, @Param('id', id) productId: string, @Body(new ZodPipe(dto.newVariantDto)) body: dto.NewVariant) {
    return this.products.addVariant(actor, productId, body);
  }
}

@Controller('variants')
export class VariantsController {
  constructor(private readonly products: ProductsService) {}

  @Patch(':id')
  @HttpCode(204)
  @RequirePermission('catalog:write')
  update(@User() actor: CurrentUser, @Param('id', id) variantId: string, @Body(new ZodPipe(dto.updateVariantDto)) body: dto.UpdateVariant) {
    return this.products.updateVariant(actor, variantId, body);
  }
}
