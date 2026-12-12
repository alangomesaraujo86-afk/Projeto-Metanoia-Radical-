import { Body, Controller, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { z } from 'zod';
import { RequirePermission, User, type CurrentUser } from '../auth/decorators.js';
import { ROLES } from '../auth/permissions.js';
import { objectId } from '../common/schemas.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { UsersService } from './users.service.js';

const update = z.object({ role: z.enum(ROLES).optional(), active: z.boolean().optional() });
const id = new ZodPipe(objectId);

@Controller('users')
@RequirePermission('team:manage')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list() {
    return this.users.list();
  }

  @Patch(':id')
  update(@User() actor: CurrentUser, @Param('id', id) userId: string, @Body(new ZodPipe(update)) body: z.output<typeof update>) {
    return this.users.update(actor, userId, body);
  }

  @Post(':id/reset-mfa')
  @HttpCode(204)
  resetMfa(@User() actor: CurrentUser, @Param('id', id) userId: string) {
    return this.users.resetMfa(actor, userId);
  }
}
