import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { catalogModels } from '../catalog/catalog.schemas.js';
import { MovementsController, StockController } from './inventory.controller.js';
import { InventoryService } from './inventory.service.js';
import { Movement, MovementSchema } from './movement.schema.js';
import { StockLedger } from './stock-ledger.js';

export const movementModel = MongooseModule.forFeature([{ name: Movement.name, schema: MovementSchema }]);

@Module({
  imports: [catalogModels, movementModel],
  controllers: [StockController, MovementsController],
  providers: [InventoryService, StockLedger],
  exports: [StockLedger],
})
export class InventoryModule {}
