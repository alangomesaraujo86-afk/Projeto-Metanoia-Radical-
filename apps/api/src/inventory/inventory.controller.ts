import { Body, Controller, Get, Header, Param, Post, Query } from '@nestjs/common';
import { RequirePermission, User, type CurrentUser } from '../auth/decorators.js';
import { objectId } from '../common/schemas.js';
import { ZodPipe } from '../common/zod.pipe.js';
import * as dto from './inventory.dto.js';
import { InventoryService } from './inventory.service.js';

@Controller('stock')
export class StockController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  list(@Query(new ZodPipe(dto.stockQuery)) query: dto.StockQuery) {
    return this.inventory.stock(query);
  }
}

@Controller('movements')
export class MovementsController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  list(@Query(new ZodPipe(dto.movementQuery)) query: dto.MovementQuery) {
    return this.inventory.list(query);
  }

  @Get('export.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="movimentacoes.csv"')
  export(@User() actor: CurrentUser, @Query(new ZodPipe(dto.movementFilter)) filter: dto.MovementFilter) {
    return this.inventory.exportCsv(actor, filter);
  }

  @Post()
  @RequirePermission('stock:write')
  register(@User() actor: CurrentUser, @Body(new ZodPipe(dto.movementDto)) body: dto.NewMovement) {
    return this.inventory.register(actor, body);
  }

  @Post(':id/reverse')
  @RequirePermission('stock:write')
  reverse(@User() actor: CurrentUser, @Param('id', new ZodPipe(objectId)) id: string, @Body(new ZodPipe(dto.reversalDto)) body: { reason: string }) {
    return this.inventory.reverse(actor, id, body.reason);
  }
}
