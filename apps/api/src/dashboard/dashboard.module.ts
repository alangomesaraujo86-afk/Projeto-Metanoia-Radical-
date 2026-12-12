import { Module } from '@nestjs/common';
import { catalogModels } from '../catalog/catalog.schemas.js';
import { movementModel } from '../inventory/inventory.module.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({ imports: [catalogModels, movementModel], controllers: [DashboardController], providers: [DashboardService] })
export class DashboardModule {}
