import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module.js';
import { ProductTypesController, ProductsController, VariantsController } from './catalog.controller.js';
import { catalogModels } from './catalog.schemas.js';
import { ProductTypesService } from './product-types.service.js';
import { ProductsService } from './products.service.js';

@Module({
  imports: [catalogModels, InventoryModule],
  controllers: [ProductTypesController, ProductsController, VariantsController],
  providers: [ProductTypesService, ProductsService],
  exports: [ProductsService],
})
export class CatalogModule {}
